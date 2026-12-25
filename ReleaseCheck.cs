using System.Net.Http;
using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.RegularExpressions;

internal static class ReleaseCheck
{
    internal const string ReleasesPage = "https://github.com/TypeNora/VOOT_Live/releases/latest";
    internal static readonly Uri ReleasesApi = new("https://api.github.com/repos/TypeNora/VOOT_Live/releases/latest");
    private const int MaxJsonBytes = 256 * 1024;
    private static readonly Regex StableTag = new(@"\Av?(0|[1-9][0-9]{0,8})\.(0|[1-9][0-9]{0,8})\.(0|[1-9][0-9]{0,8})\z", RegexOptions.CultureInvariant);

    public static async Task<Version?> CheckAsync(Version installed, CancellationToken cancellationToken, HttpMessageHandler? testTransport = null)
    {
        // A fresh, unauthenticated, read-only request. Do not send cookies, app data, or follow redirects.
        using var client = new HttpClient(testTransport ?? new HttpClientHandler { AllowAutoRedirect = false, UseCookies = false })
        { Timeout = Timeout.InfiniteTimeSpan };
        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        deadline.CancelAfter(TimeSpan.FromSeconds(4));
        var ct = deadline.Token;
        using var request = new HttpRequestMessage(HttpMethod.Get, ReleasesApi);
        request.Headers.UserAgent.ParseAdd("VOOT-Live-UpdateCheck/1.0");
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
        request.Headers.TryAddWithoutValidation("X-GitHub-Api-Version", "2022-11-28");
        try
        {
            using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, ct).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode || response.Content.Headers.ContentLength > MaxJsonBytes) return null;
            await using var source = await response.Content.ReadAsStreamAsync(ct).ConfigureAwait(false);
            using var payload = new MemoryStream();
            var buffer = new byte[8192];
            for (int count; (count = await source.ReadAsync(buffer, ct).ConfigureAwait(false)) > 0;)
            {
                if (payload.Length + count > MaxJsonBytes) return null;
                payload.Write(buffer, 0, count);
            }
            return Parse(payload.GetBuffer().AsMemory(0, (int)payload.Length), installed);
        }
        catch (Exception ex) when (ex is HttpRequestException or IOException or OperationCanceledException or JsonException)
        {
            return null; // Offline, rate limited, unavailable, or malformed: do not interrupt startup.
        }
    }

    internal static Version? Parse(ReadOnlyMemory<byte> payload, Version installed)
    {
        using var doc = JsonDocument.Parse(payload, new JsonDocumentOptions { MaxDepth = 20 });
        var release = doc.RootElement;
        if (release.ValueKind != JsonValueKind.Object ||
            !release.TryGetProperty("draft", out var draft) || draft.ValueKind != JsonValueKind.False ||
            !release.TryGetProperty("prerelease", out var pre) || pre.ValueKind != JsonValueKind.False ||
            !release.TryGetProperty("tag_name", out var tag) || tag.ValueKind != JsonValueKind.String)
            return null;
        var raw = tag.GetString()!;
        if (raw.Length > 31 || !StableTag.IsMatch(raw) || !Version.TryParse(raw.TrimStart('v'), out var next))
            return null;
        var current = new Version(installed.Major, installed.Minor, Math.Max(0, installed.Build));
        return next > current ? next : null;
    }
}
