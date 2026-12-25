using System.Diagnostics;
using System.Reflection;

partial class Live
{
    private readonly CancellationTokenSource releaseCheckLifetime = new();
    private const string ReleaseNoticeAccent = "#DDF4FF";

    private async void CheckReleaseOnStartup(object? sender, EventArgs e)
    {
        if (test || Assembly.GetExecutingAssembly().GetName().Version is not Version installed) return;
        var latest = await ReleaseCheck.CheckAsync(installed, releaseCheckLifetime.Token);
        if (latest == null || releaseCheckLifetime.IsCancellationRequested || IsDisposed || Disposing) return;
        ShowReleaseNotice(latest, installed);
    }

    private void ShowReleaseNotice(Version latest, Version installed)
    {
        var notice = new FlowLayoutPanel
        {
            Name = "releaseNotice", Dock = DockStyle.Top, AutoSize = true, WrapContents = false,
            BackColor = ColorTranslator.FromHtml(ReleaseNoticeAccent), Padding = new Padding(12, 4, 4, 4)
        };
        var message = new Label
        {
            AutoSize = true, Text = $"VOOT LIVE {latest.ToString(3)} が公開されています（使用中：{installed.ToString(3)}）",
            ForeColor = Color.FromArgb(18, 49, 64), Anchor = AnchorStyles.Left, Margin = new Padding(3, 7, 12, 4)
        };
        var details = new Button { AutoSize = true, Text = "更新内容を見る", UseVisualStyleBackColor = true };
        var dismiss = new Button { AutoSize = true, Text = "閉じる", UseVisualStyleBackColor = true };
        details.Click += (_, _) =>
        {
            try
            {
                Process.Start(new ProcessStartInfo(ReleaseCheck.ReleasesPage) { UseShellExecute = true });
            }
            catch (System.ComponentModel.Win32Exception)
            {
                MessageBox.Show(this, "ブラウザーで開けませんでした。\n" + ReleaseCheck.ReleasesPage, "VOOT LIVE");
            }
        };
        dismiss.Click += (_, _) => notice.Dispose();
        notice.Controls.AddRange([message, details, dismiss]);
        Controls.Add(notice);
        notice.SendToBack(); // Dock the notice first, then fill the remaining space with the WebView.
    }
}
