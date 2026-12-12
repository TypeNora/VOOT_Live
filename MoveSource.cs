using Microsoft.VisualBasic.FileIO;
using System.Text;
using System.Text.Json;

static class MoveSource
{
    // UTF-8 CSV. Only read a fixed file next to the app on startup or on demand.
    public static string Read()
    {
        string path = Path.Combine(AppContext.BaseDirectory, "攻撃.csv");
        static string Error(string message) => JsonSerializer.Serialize(new { moveError = message });
        if (!File.Exists(path)) return Error("実行ファイルと同じ場所に攻撃.csvがありません。");
        long number = 1;
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            if (stream.Length > 256 * 1024) return Error("攻撃.csv は256 KB以内にしてください。");
            using var csv = new TextFieldParser(stream, new UTF8Encoding(false, true), true);
            csv.SetDelimiters(",");
            var header = csv.ReadFields();
            if (header == null || !header.SequenceEqual(new[] { "機体","技名","読み方","種類","英語名","HIT","MISS","READY" }))
                return Error("攻撃.csv の1行目を確認してください。機体,技名,読み方,種類,英語名,HIT,MISS,READY の順です。");
            var rows = new List<object>();
            while (!csv.EndOfData)
            {
                number = csv.LineNumber;
                var values = csv.ReadFields();
                if (values == null || values.All(string.IsNullOrWhiteSpace)) continue;
                if (values.Length is < 2 or > 8 || values.Any(v=>v.Any(char.IsControl)))
                    return Error($"攻撃.csv の{number}行目の列数か改行を確認してください。");
                if (rows.Count >= 400) return Error("攻撃の行数は400件までです。");
                rows.Add(new { line = number, values });
            }
            return JsonSerializer.Serialize(new { moveRows = rows });
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or MalformedLineException or DecoderFallbackException or ArgumentException)
        {
            return Error($"攻撃.csv の{number}行目付近を読めません。CSV UTF-8 で保存して再度お試しください。");
        }
    }
}
