using System.Globalization;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;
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
    private static (string, DateTime, long) stamp;
    private static byte[]? cache;
    private const string Common = "ステージ相性";
    private const int MaxSize = 8_000_000;
    private static readonly XNamespace S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";

    public static byte[] Read()
    {
        lock (Gate)
        {
            try
            {
                var info = new FileInfo(FileName);
                if (!info.Exists) return JsonSerializer.SerializeToUtf8Bytes(new { missing = true, error = "「ステージ相性表を開く」で新しい表を作れます" });
                var current = (info.FullName, info.LastWriteTimeUtc, info.Length);
                if (info.Length > MaxSize || (info.Attributes & FileAttributes.ReparsePoint) != 0) return Error("相性表のファイルを確認してください");
                if (cache != null && current == stamp) return cache;
                using var stream = info.Open(FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                cache = Decode(stream);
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
        return XDocument.Load(xml, LoadOptions.PreserveWhitespace);
    }

    private static string StringText(XElement element) =>
        string.Concat(element.Descendants(element.Name.Namespace + "t").Select(x => x.Value));

    private static Dictionary<string, string> SheetParts(ZipArchive zip, out string[] pool)
    {
        XNamespace ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
        const string strings = "xl/sharedStrings.xml";
        pool = zip.GetEntry(strings) == null ? [] : Load(zip, strings).Descendants(ns + "si").Select(StringText).ToArray();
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
        if (!tabs.ContainsKey(Common)) throw new FormatException("「ステージ相性」シートを確認してください");
        return tabs;
    }

    private static string Revision(Stream stream)
    {
        stream.Position = 0;
        string hash = Convert.ToHexString(SHA256.HashData(stream));
        stream.Position = 0;
        return hash;
    }

    private static byte[] Decode(Stream stream)
    {
        string revision = Revision(stream);
        using var zip = new ZipArchive(stream, ZipArchiveMode.Read, true);
        var tabs = SheetParts(zip, out var pool);
        var rows = ReadTable(Load(zip, tabs[Common]), pool, Common, out var headers);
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
        return JsonSerializer.SerializeToUtf8Bytes(new { rows, headers, pairs, revision });
    }

    public static string OpenEditor()
    {
        lock (Gate)
        {
            try
            {
                StageTemplate.Create(FileName);
                cache = null;
                return "{\"matrixEditor\":" + Encoding.UTF8.GetString(Read()) + "}";
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                return JsonSerializer.Serialize(new { matrixEditor = new { error = "相性表を開けません。保存先を確認してください。" } });
            }
        }
    }

    // Only a validated sheet, stage and machine can address a score in C8:Q23.
    private sealed record Edit(string Tab, string Stage, string Pilot, double? Value);
    private static Edit ParseEdit(JsonElement e)
    {
        if (e.ValueKind != JsonValueKind.Array || e.GetArrayLength() != 4 ||
            e[0].ValueKind != JsonValueKind.String || e[1].ValueKind != JsonValueKind.String ||
            e[2].ValueKind != JsonValueKind.String) throw new InvalidDataException();
        double? value = null;
        if (e[3].ValueKind != JsonValueKind.Null)
        {
            if (e[3].ValueKind != JsonValueKind.Number || !e[3].TryGetDouble(out var n) || !double.IsFinite(n))
                throw new FormatException("点数には数値か空欄を指定してください。");
            value = n;
        }
        return new Edit(e[0].GetString()!, e[1].GetString()!, e[2].GetString()!, value);
    }

    private static void UpdateCells(ZipArchive zip, JsonElement changes)
    {
        var tabs = SheetParts(zip, out var pool);
        ReadTable(Load(zip, tabs[Common]), pool, Common, out var pilots);
        foreach (var group in changes.EnumerateArray().Select(ParseEdit).GroupBy(e => e.Tab))
        {
            if ((group.Key != Common && !pilots.Contains(group.Key)) || !tabs.TryGetValue(group.Key, out string? part))
                throw new InvalidDataException();
            var sheet = Load(zip, part);
            if (sheet.Root?.Element(S + "sheetProtection") != null)
                throw new FormatException($"「{group.Key}」シートは保護されています。");
            var rowNames = ReadTable(sheet, pool, group.Key, out var columns).Keys.ToArray();
            var rows = sheet.Root!.Element(S + "sheetData")!.Elements(S + "row").ToDictionary(r => (string?)r.Attribute("r") ?? "");
            var seen = new HashSet<string>();
            foreach (var edit in group)
            {
                int r = Array.IndexOf(rowNames, edit.Stage), c = Array.IndexOf(columns, edit.Pilot);
                if (r < 0 || c < 0 || !rows.TryGetValue((8+r).ToString(CultureInfo.InvariantCulture), out var row))
                    throw new InvalidDataException();
                var address = $"{(char)('C'+c)}{8+r}";
                if (!seen.Add(address)) throw new InvalidDataException();
                var cell = row.Elements(S + "c").FirstOrDefault(x => (string?)x.Attribute("r") == address);
                if (cell == null)
                {
                    if (edit.Value == null) continue;
                    // The empty template contains only column B. Preserve the order of existing cells.
                    cell = new XElement(S + "c", new XAttribute("r", address));
                    var next = row.Elements(S + "c").FirstOrDefault(x => (string?)x.Attribute("r") is { Length: > 1 } key &&
                        (char.IsLetter(key[1]) || key[0] > address[0]));
                    if (next == null) row.Add(cell); else next.AddBeforeSelf(cell);
                }
                if (cell.Element(S + "f") != null) throw new FormatException($"「{group.Key}」の {address} は数式のため変更できません。");
                cell.SetAttributeValue("t", null);
                cell.Element(S + "is")?.Remove();
                cell.SetElementValue(S + "v", edit.Value?.ToString("R", CultureInfo.InvariantCulture));
            }
            zip.GetEntry(part)!.Delete();
            using var output = zip.CreateEntry(part).Open();
            sheet.Save(output, SaveOptions.DisableFormatting);
        }
    }

    // Validate the finished copy before replacing the workbook. Never write through the HTTP/OBS endpoints.
    public static string Save(JsonElement request)
    {
        static string Failure(string message) => JsonSerializer.Serialize(new { matrixSaveError = message });
        const string conflict = "相性表が別の場所で更新されました。いったん表を閉じ、開き直してください。";
        if (request.ValueKind != JsonValueKind.Object ||
            !request.TryGetProperty("revision", out var revision) || revision.ValueKind != JsonValueKind.String ||
            !request.TryGetProperty("changes", out var changes) || changes.ValueKind != JsonValueKind.Array ||
            changes.GetArrayLength() is < 1 or > 3840) return Failure("保存する点数を確認してください。");
        lock (Gate)
        {
            string? temp = null;
            try
            {
                var info = new FileInfo(FileName);
                if (!info.Exists || info.Length > MaxSize || (info.Attributes & FileAttributes.ReparsePoint) != 0 ||
                    (File.GetAttributes(Path.Combine(AppContext.BaseDirectory, "outputs")) & FileAttributes.ReparsePoint) != 0)
                    return Failure("相性表の保存先を確認してください。");
                using var input = info.Open(FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
                string expected = revision.GetString()!;
                if (Revision(input) != expected) return Failure(conflict);
                var path = info.FullName + "." + Guid.NewGuid().ToString("N") + ".tmp";
                byte[] result;
                using (var file = File.Open(path, FileMode.CreateNew, FileAccess.ReadWrite, FileShare.None))
                {
                    temp = path;
                    input.CopyTo(file);
                    file.Position = 0;
                    using (var zip = new ZipArchive(file, ZipArchiveMode.Update, true)) UpdateCells(zip, changes);
                    file.Flush(true);
                    if (file.Length > MaxSize) return Failure("相性表のファイルが大きすぎます。");
                    result = Decode(file);
                }
                using var verify = info.Open(FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
                if (info.FullName != FileName || Revision(verify) != expected) return Failure(conflict);
                File.Replace(temp, info.FullName, null);
                temp = null;
                cache = null;
                return "{\"matrixSaved\":" + Encoding.UTF8.GetString(result) + "}";
            }
            catch (FormatException e) { return Failure(e.Message); }
            catch (Exception e) when (e is IOException or InvalidDataException or UnauthorizedAccessException or XmlException or ArgumentException)
            { return Failure("保存できません。Excelで表を開いている場合は閉じてから、もう一度保存してください。"); }
            finally
            {
                if (temp != null)
                {
                    try { File.Delete(temp); }
                    catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
                }
            }
        }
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
