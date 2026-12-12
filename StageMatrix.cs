using System.Globalization;
using System.IO.Compression;
using System.Text.Json;
using System.Xml;
using System.Xml.Linq;

// The only editable workbook is next to the published app. Read saved values
// without automating Excel or blocking its save/replace operation.
static class StageMatrix
{
    public static string FileName {
        get {
            const string book = "VOOT_ステージ相性.xlsx";
            var outputs = Path.Combine(AppContext.BaseDirectory, "outputs");
            var standard = Path.Combine(outputs, book);
            if (File.Exists(standard) || !Directory.Exists(outputs)) return standard;
            // Accept one unambiguous workbook in an older installation.
            var existing = new DirectoryInfo(outputs).EnumerateDirectories()
                .Where(d => (d.Attributes & FileAttributes.ReparsePoint) == 0 && Guid.TryParseExact(d.Name, "D", out _))
                .Select(d => Path.Combine(d.FullName, book)).Where(File.Exists).Take(2).ToArray();
            return existing.Length == 1 ? existing[0] : standard;
        }
    }
    private static readonly object Gate = new();
    private static (DateTime, long) stamp;
    private static byte[]? cache;

    public static byte[] Read()
    {
        lock (Gate)
        {
            try
            {
                var info = new FileInfo(FileName);
                if (!info.Exists) return Error("「ステージ相性表を開く」で新しい表を作れます");
                var current = (info.LastWriteTimeUtc, info.Length);
                if (info.Length > 8_000_000 || (info.Attributes & FileAttributes.ReparsePoint) != 0) return Error("相性表のファイルを確認してください");
                if (cache != null && current == stamp) return cache;
                using var stream = File.Open(FileName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                using var zip = new ZipArchive(stream, ZipArchiveMode.Read);
                cache = Decode(zip);
                stamp = current;
                return cache;
            }
            catch (FormatException e) { return Error(e.Message); }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException or InvalidDataException or XmlException or ArgumentException)
            { return Error("相性表を再読込中です。保存形式を確認してください"); }
        }
    }

    private static byte[] Error(string error) => JsonSerializer.SerializeToUtf8Bytes(new { error });

    private static XDocument Load(ZipArchive zip, string part)
    {
        var file = zip.GetEntry(part) ?? throw new InvalidDataException();
        using var stream = file.Open();
        using var xml = XmlReader.Create(stream, new XmlReaderSettings {
            DtdProcessing = DtdProcessing.Prohibit, XmlResolver = null, MaxCharactersInDocument = 2_000_000
        });
        return XDocument.Load(xml);
    }

    private static string StringText(XElement element) =>
        string.Concat(element.Descendants(element.Name.Namespace + "t").Select(x => x.Value));

    private static byte[] Decode(ZipArchive zip)
    {
        XNamespace ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
        const string strings = "xl/sharedStrings.xml";
        var pool = zip.GetEntry(strings) == null ? [] : Load(zip, strings).Descendants(ns + "si").Select(StringText).ToArray();
        // Resolve by sheet name and relationship, even after a tab is moved or saved by Excel.
        XNamespace rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
        var parts = Load(zip, "xl/_rels/workbook.xml.rels").Root!.Elements()
            .Where(e => ((string?)e.Attribute("Type"))?.EndsWith("/worksheet", StringComparison.Ordinal) == true &&
                        (string?)e.Attribute("TargetMode") != "External")
            .ToDictionary(e => (string?)e.Attribute("Id") ?? "", e => (string?)e.Attribute("Target") ?? "");
        var tabs = new Dictionary<string, string>();
        foreach (var entry in Load(zip, "xl/workbook.xml").Descendants(ns + "sheet"))
        {
            var name = (string?)entry.Attribute("name") ?? "";
            if (!parts.TryGetValue((string?)entry.Attribute(rel + "id") ?? "", out var part)) continue;
            part = part.StartsWith('/') ? part[1..] : "xl/" + part;
            if (!part.StartsWith("xl/worksheets/", StringComparison.Ordinal) || part.Contains("..") ||
                !tabs.TryAdd(name, part)) throw new InvalidDataException();
        }
        const string common = "ステージ相性";
        if (!tabs.TryGetValue(common, out var first)) throw new FormatException("「ステージ相性」シートを確認してください");
        var rows = ReadTable(Load(zip, first), pool, common, out var headers);
        var pairs = new Dictionary<string, Dictionary<string, Dictionary<string, double>>>();
        // A workbook with only the original sheet is still supported.
        if (tabs.Count > 1)
        {
            foreach (var name in headers)
            {
                if (!tabs.TryGetValue(name, out var part)) throw new FormatException($"「{name}」シートがありません");
                var table = ReadTable(Load(zip, part), pool, name, out var columns);
                if (!headers.ToHashSet().SetEquals(columns) || !rows.Keys.ToHashSet().SetEquals(table.Keys))
                    throw new FormatException($"「{name}」の機体名とステージ名を確認してください");
                pairs.Add(name, table);
            }
        }
        return JsonSerializer.SerializeToUtf8Bytes(new { rows, headers, pairs });
    }

    private static Dictionary<string, Dictionary<string, double>> ReadTable(
        XDocument sheet, string[] pool, string tab, out string[] headers)
    {
        XNamespace ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
        var cells = new Dictionary<string, XElement>();
        foreach (var c in sheet.Descendants(ns + "c"))
            if (c.Attribute("r") is { } r) cells[r.Value] = c;
        string ReadCell(string address, bool number = false)
        {
            if (!cells.TryGetValue(address, out var cell)) return "";
            var kind = (string?)cell.Attribute("t") ?? "n";
            var value = cell.Element(ns + "v")?.Value ?? "";
            if (kind == "inlineStr") value = StringText(cell);
            if (kind == "s")
            {
                if (!int.TryParse(value, out int index) || (uint)index >= pool.Length) throw new InvalidDataException();
                value = pool[index];
            }
            if (number && (kind != "n" && value.Length > 0 || cell.Element(ns + "f") != null && value.Length == 0))
                throw new FormatException($"「{tab}」の {address} を数値か空欄にしてください");
            return value.Trim();
        }
        headers = Enumerable.Range(0, 15).Select(i => ReadCell($"{(char)('C' + i)}7")).ToArray();
        if (headers.Contains("") || headers.Distinct().Count() != headers.Length)
            throw new FormatException($"「{tab}」の機体名を確認してください");
        var rows = new Dictionary<string, Dictionary<string, double>>();
        for (int r = 8; r <= 23; r++)
        {
            var name = ReadCell($"B{r}");
            var row = new Dictionary<string, double>();
            if (name == "" || !rows.TryAdd(name, row)) throw new FormatException($"「{tab}」の B{r} のステージ名を確認してください");
            for (int i = 0; i < headers.Length; i++)
            {
                var address = $"{(char)('C' + i)}{r}";
                var value = ReadCell(address, true);
                if (value == "") continue;
                if (!double.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) || !double.IsFinite(n))
                    throw new FormatException($"「{tab}」の {address} を数値か空欄にしてください");
                row.Add(headers[i], n);
            }
        }
        return rows;
    }
}
