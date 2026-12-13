using Microsoft.VisualBasic.FileIO;
using System.Text;
using System.Text.Json;

static class MoveSource
{
    // Only these files next to the executable can be requested by the WebView.
    private static readonly string[] ScoreFiles = ["機体相性.csv", "機体評価.csv", "状況評価.csv"];
    private static readonly string[] MoveHeader = ["機体","技名","読み方","種類","英語名","HIT","MISS","READY"];
    private sealed record CsvRow(long line, string[] values);
    private sealed record CsvTable(string file, string[] header, List<CsvRow> rows);

    private static CsvTable ReadTable(string file)
    {
        string path = Path.Combine(AppContext.BaseDirectory, file);
        if (!File.Exists(path)) throw new InvalidDataException($"実行ファイルと同じ場所に{file}がありません。");
        long number = 1;
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            if (stream.Length > 256 * 1024) throw new InvalidDataException($"{file} は256 KB以内にしてください。");
            using var csv = new TextFieldParser(stream, new UTF8Encoding(false, true), true);
            csv.SetDelimiters(",");
            var header = csv.ReadFields();
            if (header == null || header.Length > 32) throw new InvalidDataException($"{file} の1行目を確認してください。");
            var rows = new List<CsvRow>();
            while (!csv.EndOfData)
            {
                number = csv.LineNumber;
                var values = csv.ReadFields();
                if (values == null || values.All(string.IsNullOrWhiteSpace)) continue;
                if (values.Length < 2 || values.Length > header.Length || values.Any(v=>v.Any(char.IsControl)))
                    throw new InvalidDataException($"{file} の{number}行目の列数か改行を確認してください。");
                if (rows.Count >= 400) throw new InvalidDataException($"{file} の行数は400件までです。");
                rows.Add(new CsvRow(number, values));
            }
            return new CsvTable(file, header, rows);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or MalformedLineException or DecoderFallbackException or ArgumentException)
        {
            throw new InvalidDataException($"{file} の{number}行目付近を読めません。CSV UTF-8 で保存して再度お試しください。", ex);
        }
    }

    public static string Read()
    {
        try
        {
            var table = ReadTable("攻撃.csv");
            bool sustainColumn = table.header.SequenceEqual(MoveHeader.Append("持続点"));
            if (!sustainColumn && !table.header.SequenceEqual(MoveHeader))
                throw new InvalidDataException("攻撃.csv の1行目は 機体,技名,読み方,種類,英語名,HIT,MISS,READY,持続点 の順です。");
            return JsonSerializer.Serialize(new { moveRows = table.rows, sustainColumn });
        }
        catch (InvalidDataException ex) { return JsonSerializer.Serialize(new { moveError = ex.Message }); }
    }

    public static string ReadScores()
    {
        try { return JsonSerializer.Serialize(new { scoreTables = ScoreFiles.Select(ReadTable).ToArray() }); }
        catch (InvalidDataException ex) { return JsonSerializer.Serialize(new { scoreError = ex.Message }); }
    }
}
