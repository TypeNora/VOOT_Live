using Microsoft.VisualBasic.FileIO;
using System.Globalization;
using System.Security.Cryptography;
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
                int limit = file switch { "状況説明/言い換え.csv" => 1500, "状況説明/読み上げ文.csv" => 1800, _ => 400 };
                if (rows.Count >= limit) throw new InvalidDataException($"{file} の行数は{limit}件までです。");
                rows.Add(new CsvRow(number, values));
            }
            return new CsvTable(file, header, rows);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or MalformedLineException or DecoderFallbackException or ArgumentException)
        {
            throw new InvalidDataException($"{file} の{number}行目付近を読めません。CSV UTF-8 で保存して再度お試しください。", ex);
        }
    }

    // The names are fixed by the app. Neither the web UI nor CSV contents supply paths.
    private static readonly string[] Pilots = ["ライデン","シュタインボック","グリスボック","テムジン","10／80SP","バルシリーズ","エンジェラン","スペシネフ","アファームドST","アファームドBT","アファームドC","サイファー","フェイイェンKn","ドルドレイ","アジム"];
    public static string CommentaryFolder => Path.Combine(AppContext.BaseDirectory, "状況説明");
    private static object CommentarySheet(CsvTable table) =>
        new { table.file, table.header, table.rows, revision = Revision(table) };

    // One-time refresh for the revised replacement dictionary only.
    // A colocated receipt survives reinstalling into this directory.
    private static void RefreshRewordDictionary(DirectoryInfo folder)
    {
        const string campaign = "20261217-e9d2dc1a";
        string target = Path.Combine(folder.FullName, "言い換え.csv");
        string receipt = Path.Combine(folder.FullName, ".言い換え-" + campaign + ".applied");
        string backup = Path.Combine(folder.FullName, "言い換え.更新前-" + campaign + ".csv");
        var targetFile = new FileInfo(target);
        if (targetFile.Exists && (targetFile.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new InvalidDataException("言い換え.csv のリンク先は更新できません。");
        if (File.Exists(receipt) || (targetFile.Exists && File.Exists(backup))) return;
        using var resource = typeof(MoveSource).Assembly.GetManifestResourceStream("VootLive.Commentary.csv")
            ?? throw new InvalidDataException("更新用の言い換え辞書を読み込めません。");
        using var data = new MemoryStream();
        resource.CopyTo(data);
        byte[] updated = data.ToArray();
        if (updated.Length > 256 * 1024 || !Convert.ToHexString(SHA256.HashData(updated)).Equals(
            "E9D2DC1A88DA5EA6BD1F04B10F437A69C29A0CD33CDABE55F53E04085024C025", StringComparison.Ordinal))
            throw new InvalidDataException("更新用の言い換え辞書を確認できません。");
        bool same = targetFile.Exists && targetFile.Length == updated.Length && File.ReadAllBytes(target).AsSpan().SequenceEqual(updated);
        if (!same)
        {
            string temp = Path.Combine(folder.FullName, ".言い換え-" + Guid.NewGuid().ToString("N") + ".tmp");
            try
            {
                using (var outFile = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                {
                    outFile.Write(updated);
                    outFile.Flush(flushToDisk: true);
                }
                if (targetFile.Exists) File.Replace(temp, target, backup);
                else File.Move(temp, target);
            }
            finally { if (File.Exists(temp)) File.Delete(temp); }
        }
        using var marker = new FileStream(receipt, FileMode.CreateNew, FileAccess.Write, FileShare.None);
    }
    public static string ReadCommentary()
    {
        try
        {
            var folder = Directory.CreateDirectory(CommentaryFolder);
            if ((folder.Attributes & FileAttributes.ReparsePoint) != 0)
                throw new InvalidDataException("状況説明フォルダーのリンク先は読み込めません。");
            RefreshRewordDictionary(folder);
            var tables = new List<object>();
            void Add(string name, string header, IEnumerable<string> defaults)
            {
                var relative = "状況説明/" + name + ".csv";
                var path = Path.Combine(AppContext.BaseDirectory, relative);
                if (!File.Exists(path))
                {
                    // First use only. Keep personal text out of application updates.
                    using var stream = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None);
                    using var output = new StreamWriter(stream, new UTF8Encoding(true));
                    output.WriteLine(header);
                    foreach (var row in defaults) output.WriteLine(row);
                }
                if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
                    throw new InvalidDataException($"{relative} のリンク先は読み込めません。");
                var data = ReadTable(relative);
                if (!data.header.SequenceEqual(header.Split(',')))
                    throw new InvalidDataException($"{relative} の1行目は「{header}」です。");
                tables.Add(CommentarySheet(data));
            }
            foreach (string name in Pilots)
                Add(name, "ステージ,開幕", StageTemplate.StageNames.Prepend("全ステージ").Select(s => s + ","));
            Add("組み合わせ別", "自機,相手,相性の解説", Pilots.SelectMany(me => Pilots.Select(foe => $"{me},{foe},")));
            Add("距離別", "機体,近接間合い,近距離,中距離,遠距離", Pilots.Prepend("共通").Select(s => s + ",,,,"));
            using var shared = typeof(MoveSource).Assembly.GetManifestResourceStream("VootLive.CommonLines.csv")
                ?? throw new InvalidDataException("標準の共通実況を読み込めません。");
            using var common = new StreamReader(shared, Encoding.UTF8);
            Add("共通実況", common.ReadLine()!, common.ReadToEnd().Split(['\r','\n'], StringSplitOptions.RemoveEmptyEntries));
            using var seed = typeof(MoveSource).Assembly.GetManifestResourceStream("VootLive.Commentary.csv")
                ?? throw new InvalidDataException("標準の状況説明を読み込めません。");
            using var lines = new StreamReader(seed, Encoding.UTF8);
            Add("言い換え", lines.ReadLine()!, lines.ReadToEnd().Split(['\r','\n'], StringSplitOptions.RemoveEmptyEntries));
            using var spoken = typeof(MoveSource).Assembly.GetManifestResourceStream("VootLive.SpokenLines.csv")
                ?? throw new InvalidDataException("標準の読み上げ文を読み込めません。");
            using var spokenRows = new StreamReader(spoken, Encoding.UTF8);
            Add("読み上げ文", spokenRows.ReadLine()!, spokenRows.ReadToEnd().Split(['\r','\n'], StringSplitOptions.RemoveEmptyEntries));
            return JsonSerializer.Serialize(new { commentaryTables = tables });
        }
        catch (InvalidDataException ex) { return JsonSerializer.Serialize(new { commentaryError = ex.Message }); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return JsonSerializer.Serialize(new { commentaryError = "状況説明フォルダーを確認してください。保存後に再読み込みできます。" });
        }
    }

    // Legacy eight-column files use built-in scores. Their optional duration
    // column follows READY; current files put it after 持続点.
    private static bool HasScores(CsvTable table)
    {
        var names = table.header.LastOrDefault() == "持続秒数" ? table.header[..^1] : table.header;
        if (names.SequenceEqual(MoveHeader.Append("持続点"))) return true;
        if (names.SequenceEqual(MoveHeader)) return false;
        throw new InvalidDataException("攻撃.csv の1行目は 機体,技名,読み方,種類,英語名,HIT,MISS,READY,持続点,持続秒数 の順です。");
    }

    public static string Read()
    {
        try
        {
            var table = ReadTable("攻撃.csv");
            return JsonSerializer.Serialize(new { moveRows = table.rows, sustainColumn = HasScores(table), moveRevision = Revision(table) });
        }
        catch (InvalidDataException ex) { return JsonSerializer.Serialize(new { moveError = ex.Message }); }
    }

    public static string ReadScores()
    {
        try
        {
            var scoreTables = ScoreFiles.Select(ReadTable).ToArray();
            return JsonSerializer.Serialize(new { scoreTables, diagramRevision = Revision(scoreTables[0]) });
        }
        catch (InvalidDataException ex) { return JsonSerializer.Serialize(new { scoreError = ex.Message }); }
    }

    // Hash the parsed cells, ignoring blank lines and platform-specific newlines.
    private static string Revision(CsvTable table) =>
        Convert.ToHexString(SHA256.HashData(JsonSerializer.SerializeToUtf8Bytes(
            new { table.header, rows = table.rows.Select(row => row.values) })));

    private static bool SaveTable(CsvTable table, string expected)
    {
        string path = Path.Combine(AppContext.BaseDirectory, table.file);
        string temp = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
        bool created = false;
        static string Quote(string s) => s.IndexOfAny([',','"']) < 0 ? s : "\"" + s.Replace("\"", "\"\"") + "\"";
        try
        {
            using (var output = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                created = true;
                using var writer = new StreamWriter(output, new UTF8Encoding(true));
                foreach (var row in table.rows.Select(r => r.values).Prepend(table.header))
                    writer.WriteLine(string.Join(",", row.Select(Quote)));
                writer.Flush();
                if (output.Length > 256 * 1024) throw new InvalidDataException($"{table.file} は256 KB以内にしてください。");
                output.Flush(true);
            }
            if (Revision(ReadTable(table.file)) != expected) return false;
            File.Replace(temp, path, null);
            created = false;
            return true;
        }
        finally
        {
            if (created)
            {
                try { File.Delete(temp); }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
            }
        }
    }


    public static string AddSpeechLine(JsonElement request)
    {
        static string Error(string message) => JsonSerializer.Serialize(new { speechLineError = message });
        const string file = "状況説明/読み上げ文.csv";
        if (request.ValueKind != JsonValueKind.Object ||
            !request.TryGetProperty("role", out var roleData) || roleData.ValueKind != JsonValueKind.String ||
            !request.TryGetProperty("text", out var textData) || textData.ValueKind != JsonValueKind.String)
            return Error("追加する読み上げ文を選んでください。");
        string role = roleData.GetString()!, line = textData.GetString()!.Trim();
        if (role is not ("実況" or "解説" or "実況2" or "音声テスト") ||
            line.Length is < 1 or > 1024 || line.Any(char.IsControl))
            return Error("この読み上げ文は追加できません。");
        try
        {
            string path = Path.Combine(AppContext.BaseDirectory, file);
            if ((File.GetAttributes(CommentaryFolder) & FileAttributes.ReparsePoint) != 0 ||
                (File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
                return Error("状況説明フォルダーのリンク先には保存できません。");
            var table = ReadTable(file);
            if (table.rows.Any(x => x.values.Length > 1 && x.values[0] == role && x.values[1] == line))
                return ReadCommentary();
            if (table.rows.Count >= 1800)
                return Error("読み上げ文の件数が上限です。不要な登録をCSVで整理してください。");
            var oldRevision = Revision(table);
            table.rows.Add(new CsvRow(table.rows.Count + 2, [role, line, ""]));
            if (!SaveTable(table, oldRevision))
                return Error("読み上げ文.csvが変更されています。再読み込みしてください。");
            return ReadCommentary();
        }
        catch (InvalidDataException ex) { return Error(ex.Message); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        { return Error("読み上げ文.csvに保存できません。Excelで開いている場合は閉じてください。"); }
    }

    public static string SaveCommentary(JsonElement request)
    {
        var saved = new List<object>();
        string Result(string? error = null) =>
            JsonSerializer.Serialize(new { commentarySaved = saved, commentarySaveError = error });
        const string invalid = "状況説明の変更内容を確認してください。";
        const string conflict = "が外部で変更されました。変更内容を控えてから再読み込みしてください。";
        var pending = new Dictionary<string, (CsvTable table, string revision)>();
        try
        {
            if (request.ValueKind != JsonValueKind.Array || request.GetArrayLength() is < 1 or > 20)
                return Result(invalid);
            if ((File.GetAttributes(CommentaryFolder) & FileAttributes.ReparsePoint) != 0)
                return Result("状況説明フォルダーのリンク先には保存できません。");

            // Check the entire batch before replacing any individual CSV.
            foreach (var part in request.EnumerateArray())
            {
                if (part.ValueKind != JsonValueKind.Object ||
                    !part.TryGetProperty("sheet", out var sheet) || sheet.ValueKind != JsonValueKind.String ||
                    !part.TryGetProperty("revision", out var version) || version.ValueKind != JsonValueKind.String ||
                    !part.TryGetProperty("changes", out var changes) || changes.ValueKind != JsonValueKind.Array ||
                    changes.GetArrayLength() is < 1 or > 3000) return Result(invalid);
                string name = sheet.GetString()!;
                if ((name != "距離別" && name != "言い換え" && name != "組み合わせ別" && name != "共通実況" && name != "読み上げ文" && !Pilots.Contains(name)) || pending.ContainsKey(name))
                    return Result(invalid);
                string file = "状況説明/" + name + ".csv";
                string path = Path.Combine(AppContext.BaseDirectory, file);
                if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
                    return Result($"{file} のリンク先には保存できません。");
                var table = ReadTable(file);
                string expected = version.GetString()!;
                if (Revision(table) != expected) return Result(file + conflict);
                int first = name is "言い換え" or "組み合わせ別" or "共通実況" or "読み上げ文" ? 2 : 1;
                int width = name switch { "組み合わせ別" or "共通実況" or "読み上げ文" => 3, "距離別" => 5, "言い換え" => 4, _ => 2 };
                if (table.header.Length != width) return Result(invalid);
                var seen = new HashSet<(int, int)>();
                foreach (var edit in changes.EnumerateArray())
                {
                    if (edit.ValueKind != JsonValueKind.Array || edit.GetArrayLength() != 3 ||
                        edit[0].ValueKind != JsonValueKind.Number || !edit[0].TryGetInt32(out int row) ||
                        edit[1].ValueKind != JsonValueKind.Number || !edit[1].TryGetInt32(out int column) ||
                        edit[2].ValueKind != JsonValueKind.String || row < 0 || row >= table.rows.Count ||
                        column < first || column >= width || !seen.Add((row, column))) return Result(invalid);
                    string value = edit[2].GetString()!.Trim();
                    if (value.Any(char.IsControl) || (name != "言い換え" && value.Length > 0 &&
                        value.Split(['｜', '|']).All(string.IsNullOrWhiteSpace))) return Result(invalid);
                    var data = table.rows[row];
                    var fields = data.values;
                    if (fields.Length < width) Array.Resize(ref fields, width);
                    for (int i = data.values.Length; i < width; i++) fields[i] = "";
                    fields[column] = value;
                    table.rows[row] = new CsvRow(data.line, fields);
                }
                pending.Add(name, (table, expected));
            }
            foreach (var (table, revision) in pending.Values)
            {
                if (!SaveTable(table, revision)) return Result(table.file + conflict);
                saved.Add(CommentarySheet(table));
            }
            return Result();
        }
        catch (InvalidDataException ex) { return Result(ex.Message); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return Result("状況説明を保存できません。Excelで開いている場合は閉じて、もう一度保存してください。");
        }
    }

    public static string SaveDurations(JsonElement request)
    {
        static string Error(string message) => JsonSerializer.Serialize(new { durationError = message });
        const string invalid = "持続秒数は0より大きな数値か空欄にしてください。";
        const string conflict = "攻撃.csv が変更されています。攻撃を再読み込みしてください。";
        if (request.ValueKind != JsonValueKind.Object ||
            !request.TryGetProperty("revision", out var revision) || revision.ValueKind != JsonValueKind.String ||
            !request.TryGetProperty("changes", out var changes) || changes.ValueKind != JsonValueKind.Array ||
            changes.GetArrayLength() is < 1 or > 400) return Error(invalid);
        try
        {
            const string file = "攻撃.csv";
            string path = Path.Combine(AppContext.BaseDirectory, file);
            if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0) return Error("攻撃.csv のリンク先には保存できません。");
            using var guard = File.Open(path, FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
            var table = ReadTable(file);
            string expected = revision.GetString()!;
            if (Revision(table) != expected) return Error(conflict);
            bool sustainColumn = HasScores(table);
            int col = sustainColumn ? 9 : 8;
            if (table.header.Length == col) table = table with { header = [..table.header, "持続秒数"] };
            var edits = new Dictionary<long, string>();
            foreach (var edit in changes.EnumerateArray())
            {
                if (edit.ValueKind != JsonValueKind.Array || edit.GetArrayLength() != 2 ||
                    edit[0].ValueKind != JsonValueKind.Number || !edit[0].TryGetInt64(out long index)) return Error(invalid);
                string value = "";
                if (edit[1].ValueKind != JsonValueKind.Null)
                {
                    if (edit[1].ValueKind != JsonValueKind.Number || !edit[1].TryGetDouble(out double seconds) ||
                        !double.IsFinite(seconds) || seconds <= 0) return Error(invalid);
                    value = seconds.ToString("R", CultureInfo.InvariantCulture);
                }
                if (!edits.TryAdd(index, value)) return Error(invalid);
            }
            for (int i = 0; i < table.rows.Count; i++)
            {
                var row = table.rows[i];
                var cells = row.values.Concat(Enumerable.Repeat("", col + 1 - row.values.Length)).ToArray();
                if (edits.Remove(i, out string? value)) cells[col] = value;
                table.rows[i] = row with { values = cells };
            }
            if (edits.Count != 0 || !SaveTable(table, expected)) return Error(conflict);
            return JsonSerializer.Serialize(new { durationsSaved = table.rows, sustainColumn, moveRevision = Revision(table) });
        }
        catch (InvalidDataException e) { return Error(e.Message); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        { return Error("攻撃.csv に保存できません。Excelで開いていたら閉じてから、もう一度保存してください。"); }
    }

    // Never accept a destination, CSV contents or the reverse value from the WebView.
    public static string SaveDiagram(JsonElement request)
    {
        static string Error(string message) => JsonSerializer.Serialize(new { diagramSaveError = message });
        const string invalid = "相性値は0～10の範囲で、小数第1位まで入力してください。";
        const string conflict = "機体相性.csv が別の場所で変更されました。表を閉じて評価基準を再読み込みしてください。";
        if (request.ValueKind != JsonValueKind.Object ||
            !request.TryGetProperty("revision", out var revision) || revision.ValueKind != JsonValueKind.String ||
            !request.TryGetProperty("pairs", out var pairs) || pairs.ValueKind != JsonValueKind.Array ||
            pairs.GetArrayLength() is < 1 or > 105) return Error(invalid);

        string file = ScoreFiles[0], path = Path.Combine(AppContext.BaseDirectory, file);
        try
        {
            if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
                return Error("機体相性.csv のリンク先には保存できません。");
            // Deny concurrent writers during read / replace. Excel may require the file to be closed.
            using var guard = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
            var table = ReadTable(file);
            if (revision.GetString() != Revision(table)) return Error(conflict);
            if (table.header.Length != 16 || table.header[0] != "機体" || table.rows.Count != 15 ||
                table.rows.Any(row => row.values.Length != 16)) return Error(conflict);
            var seen = new HashSet<(int, int)>();
            static string Format(int value) => (value / 10m).ToString("0.#", CultureInfo.InvariantCulture);
            foreach (var pair in pairs.EnumerateArray())
            {
                if (pair.ValueKind != JsonValueKind.Array || pair.GetArrayLength() != 3 ||
                    pair[0].ValueKind != JsonValueKind.String || pair[1].ValueKind != JsonValueKind.String ||
                    pair[2].ValueKind != JsonValueKind.Number || !pair[2].TryGetInt32(out int tenths) ||
                    tenths is < 0 or > 100) return Error(invalid);
                string a = pair[0].GetString()!, b = pair[1].GetString()!;
                int colA = Array.IndexOf(table.header, a), colB = Array.IndexOf(table.header, b);
                var rowA = table.rows.Find(r => r.values[0] == a);
                var rowB = table.rows.Find(r => r.values[0] == b);
                if (colA <= 0 || colB <= 0 || rowA == null || rowB == null || a == b ||
                    !seen.Add((Math.Min(colA, colB), Math.Max(colA, colB)))) return Error(invalid);
                rowA.values[colB] = Format(tenths);
                rowB.values[colA] = Format(100 - tenths);
            }
            if (!SaveTable(table, revision.GetString()!)) return Error(conflict);
            return JsonSerializer.Serialize(new { diagramSaved = table, diagramRevision = Revision(table) });
        }
        catch (InvalidDataException ex) { return Error(ex.Message); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return Error("機体相性.csv に保存できません。Excelなどで開いていたら閉じて、保存し直してください。");
        }
    }
}
