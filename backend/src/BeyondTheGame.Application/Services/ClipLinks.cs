using System.Text.RegularExpressions;
using System.Web;

namespace BeyondTheGame.Application.Services;

public static class ClipLinks
{
    public const string Server = "1044113933700710490";

    public static string Parse(string input)
    {
        static RuleException Invalid() => new("Use um link do YouTube, Twitch, Medal ou de uma mensagem do Discord do Bora Jogar.");
        if (!Uri.TryCreate(input.Trim(), UriKind.Absolute, out var url) || url.Scheme is not ("http" or "https")
            || url.UserInfo.Length > 0 || !url.IsDefaultPort) throw Invalid();
        var host = Regex.Replace(url.IdnHost, @"^(www|m|music)\.", "");
        var parts = url.AbsolutePath.Split('/', StringSplitOptions.RemoveEmptyEntries);
        string PathAt(int i) => parts.ElementAtOrDefault(i) ?? "";
        string Query(string key) => HttpUtility.ParseQueryString(url.Query)[key] ?? "";
        static bool Valid(string id, int min, int max) => id.Length >= min && id.Length <= max &&
            id.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_');
        static bool Numeric(string value, int min, int max) => value.Length >= min && value.Length <= max && value.All(char.IsAsciiDigit);

        if (host is "youtu.be" or "youtube.com" or "youtube-nocookie.com")
        {
            var id = host == "youtu.be" ? PathAt(0) : PathAt(0) switch
            {
                "watch" => Query("v"),
                "embed" or "shorts" or "live" => PathAt(1),
                _ => ""
            };
            if (Valid(id, 11, 11)) return "youtube:" + id;
        }
        if (host is "clips.twitch.tv" or "twitch.tv")
        {
            if (host == "twitch.tv" && PathAt(0) == "videos" && Numeric(PathAt(1), 3, 15)) return "twitchvod:" + PathAt(1);
            var id = host == "clips.twitch.tv" ? (PathAt(0) == "embed" ? Query("clip") : PathAt(0))
                : PathAt(1) == "clip" ? PathAt(2) : "";
            if (Valid(id, 4, 100)) return "twitch:" + id;
        }
        if (host == "medal.tv")
        {
            int at = Array.FindIndex(parts, v => v is "clips" or "clip");
            if (at >= 0 && Valid(PathAt(at + 1), 3, 40))
                return "medal:" + PathAt(at + 1) + (Valid(PathAt(at + 2), 3, 60) ? "/" + PathAt(at + 2) : "");
        }
        if (host is "discord.com" or "ptb.discord.com" or "canary.discord.com" or "discordapp.com"
            && PathAt(0) == "channels" && PathAt(1) == Server && Numeric(PathAt(2), 5, 25) && Numeric(PathAt(3), 5, 25))
            return "discord:" + PathAt(2) + "/" + PathAt(3);
        throw Invalid();
    }
}
