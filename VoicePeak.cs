using System.Diagnostics;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

// Only a locally installed VOICEPEAK is eligible. The web UI cannot choose an
// executable, command-line switches, or input and output file locations.
sealed class VoicePeak
{
    private CancellationTokenSource? current;
    private string? executable;
    private string[] speakers = [];

    public void Cancel() => current?.Cancel();

    private static IEnumerable<string> Installations()
    {
        yield return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "VOICEPEAK", "voicepeak.exe");
        using var installs = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall");
        if (installs == null) yield break;
        foreach (string key in installs.GetSubKeyNames())
        {
            if (!key.StartsWith("VOICEPEAK", StringComparison.OrdinalIgnoreCase)) continue;
            using var app = installs.OpenSubKey(key);
            if (app?.GetValue("InstallLocation") is string folder &&
                Path.IsPathFullyQualified(folder) && !folder.StartsWith(@"\\",StringComparison.Ordinal))
                yield return Path.Combine(folder,"voicepeak.exe");
        }
    }

    private static string Find()
    {
        bool old = false;
        foreach (var path in Installations().Distinct(StringComparer.OrdinalIgnoreCase).Where(File.Exists))
        {
            var file = FileVersionInfo.GetVersionInfo(path);
            if (new Version(file.FileMajorPart,file.FileMinorPart,file.FileBuildPart) >= new Version(1,2,1))
                return path;
            old = true;
        }
        throw new FormatException(old ? "VOICEPEAKは1.2.1以上が必要です。" : "VOICEPEAKが見つかりません。");
    }

    private static async Task<string> RunAsync(string path, CancellationToken token, params string[] args)
    {
        var start = new ProcessStartInfo(path)
        {
            UseShellExecute=false, CreateNoWindow=true, WindowStyle=ProcessWindowStyle.Hidden,
            WorkingDirectory=Path.GetDirectoryName(path)!, RedirectStandardOutput=true, StandardOutputEncoding=Encoding.UTF8
        };
        foreach (var argument in args) start.ArgumentList.Add(argument);
        token.ThrowIfCancellationRequested();
        using var process = Process.Start(start) ?? throw new InvalidOperationException();
        using var cancel = token.Register(() =>
        {
            try { if (!process.HasExited) process.Kill(); }
            catch (InvalidOperationException) { }
            catch (System.ComponentModel.Win32Exception) { }
        });
        var output = process.StandardOutput.ReadToEndAsync();
        await process.WaitForExitAsync();
        token.ThrowIfCancellationRequested();
        if (process.ExitCode != 0) throw new InvalidOperationException();
        return await output;
    }

    public async Task<string?> HandleAsync(JsonElement request)
    {
        if (request.ValueKind!=JsonValueKind.Object || !request.TryGetProperty("action",out var action) ||
            action.ValueKind!=JsonValueKind.String) return null;
        var op=action.GetString();
        if (op=="stop") { Cancel(); return null; }
        if (op is not ("list" or "speak") || !request.TryGetProperty("id",out var id) ||
            id.ValueKind!=JsonValueKind.Number || !id.TryGetInt32(out int peakId)) return null;
        Cancel();
        using var task = new CancellationTokenSource(TimeSpan.FromSeconds(7));
        current = task;
        string Error(string message) => JsonSerializer.Serialize(new { peakId, error=message });
        string? wav=null;
        try
        {
            if (op=="list")
            {
                speakers=[];
                executable=Find();
                var names=await RunAsync(executable,task.Token,"--list-narrator");
                speakers=names.Split(['\r','\n'],StringSplitOptions.RemoveEmptyEntries|StringSplitOptions.TrimEntries)
                              .Where(x=>x.Length<=120&&!x.StartsWith('-')).Distinct().ToArray();
                if (speakers.Length==0) return Error("VOICEPEAKの話者が見つかりません。");
                return JsonSerializer.Serialize(new { peakId,speakers });
            }
            var speaker=request.GetProperty("speaker").GetString();
            var text=request.GetProperty("text").GetString();
            if (executable==null || string.IsNullOrWhiteSpace(speaker) || !speakers.Contains(speaker) ||
                string.IsNullOrWhiteSpace(text) || text.Length>140)
                return Error("VOICEPEAKの話者と読み上げ文を確認してください。");
            wav=Path.Combine(Path.GetTempPath(),"VootLive-"+Guid.NewGuid().ToString("N")+".wav");
            await RunAsync(executable,task.Token,"-n",speaker,"--speed","150","-s",text,"-o",wav);
            if (new FileInfo(wav).Length is <44 or > 8_000_000) throw new InvalidDataException();
            var audio=await File.ReadAllBytesAsync(wav,task.Token);
            return JsonSerializer.Serialize(new { peakId,audio });
        }
        catch (OperationCanceledException) { return Error("VOICEPEAKの応答がありません。"); }
        catch (FormatException e) { return Error(e.Message); }
        catch (Exception) { return Error("VOICEPEAKで音声を作れませんでした。"); }
        finally
        {
            if (ReferenceEquals(current,task)) current=null;
            if (wav!=null)
            {
                try { File.Delete(wav); }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
        }
    }
}
