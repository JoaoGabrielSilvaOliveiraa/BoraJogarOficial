using System.Net.Http.Json;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace BeyondTheGame.Infrastructure.Repositories;

// No redirects, cookies, user-supplied hosts or logging of webhook tokens.
public sealed class CommunityNotifications(IConfiguration settings, ILogger<CommunityNotifications> logger) : ICommunityNotifications
{
    private static readonly HttpClient Client = new(new SocketsHttpHandler
    {
        AllowAutoRedirect = false,
        UseCookies = false,
        PooledConnectionLifetime = TimeSpan.FromMinutes(5)
    })
    { Timeout = TimeSpan.FromSeconds(4), MaxResponseContentBufferSize = 512 * 1024 };

    public async Task<string?> ThumbnailAsync(string reference)
    {
        var parts = reference.Split(':', 2);
        string? url = parts[0] switch
        {
            "twitch" => "https://clips.twitch.tv/" + parts[1],
            "twitchvod" => "https://www.twitch.tv/videos/" + parts[1],
            "medal" => "https://medal.tv/clips/" + parts[1].Split('/')[0],
            _ => null
        };
        if (url == null) return null;
        try
        {
            var html = await Client.GetStringAsync(url);
            var meta = Regex.Match(html, """<meta\b[^>]{0,2048}["']og:image(?::url)?["'][^>]{0,2048}>""", RegexOptions.IgnoreCase, TimeSpan.FromMilliseconds(150)).Value;
            var image = System.Net.WebUtility.HtmlDecode(Regex.Match(meta, """content=["']([^"']+)["']""", RegexOptions.IgnoreCase).Groups[1].Value);
            if (Uri.TryCreate(image, UriKind.Absolute, out var uri) && uri.Scheme == "https" && uri.UserInfo.Length == 0 &&
                Regex.IsMatch(uri.IdnHost, @"(^|\.)(medal\.tv|jtvnw\.net|twitch\.tv|twitchcdn\.net)$")) return image;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or RegexMatchTimeoutException) { }
        return null;
    }

    public async Task NotifyAsync(CommunityArt post, bool report, string? reason = null, int count = 0)
    {
        var hook = settings[report ? "Discord:ModerationWebhook" : "Discord:CommunityWebhook"];
        if (string.IsNullOrEmpty(hook) || !Regex.IsMatch(hook, @"\Ahttps://discord\.com/api/webhooks/\d+/[\w-]+\z")) return;
        var tab = report ? "moderacao" : post.Kind == "clipe" ? "clipes" : post.Kind;
        var link = settings["Site:PublicUrl"]?.TrimEnd('/');
        var title = report ? $"Denúncia · {reason} · {count}" + (post.Hidden ? " · Oculto" : "") : "Nova publicação · " + post.Kind;
        try
        {
            using var response = await Client.PostAsJsonAsync(hook, new
            {
                allowed_mentions = new { parse = Array.Empty<string>() },
                embeds = new[]{new {title,description=post.Title,color=report?0xff5a7a:0xf2c14e,
                    url=link?.StartsWith("https://")==true?link+"/comunidade.html#"+tab:null}}
            });
            if (!response.IsSuccessStatusCode) logger.LogWarning("Community notification returned {Status}", response.StatusCode);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        { logger.LogWarning("Community notification could not be delivered."); }
    }
}
