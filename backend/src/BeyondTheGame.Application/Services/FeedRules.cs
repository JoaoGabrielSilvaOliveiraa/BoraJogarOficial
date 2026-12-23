using System.Text;
using System.Text.RegularExpressions;

namespace BeyondTheGame.Application.Services;

public static class FeedRules
{
    private static readonly string[] Blocked = ["viado", "veado gay", "bicha", "traveco", "boiola", "baitola", "crioulo", "macaco preto", "tiziu", "retardado", "mongoloide", "nigger", "nigga", "faggot", "heil hitler", "sieg heil", "se mata", "vai se matar", "kys", "estupro", "estuprar", "estuprador", "pedofilo", "porno", "porn", "pornhub", "xvideos", "putaria", "buceta", "boceta", "xoxota", "xereca", "piroca", "punheta", "siririca", "boquete", "nudes", "hentai", "onlyfans"];
    private static string Clean(string text) => Regex.Replace(text.Normalize().ReplaceLineEndings("\n"),
        @"[\x00-\x09\x0B-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]", "");

    public static void Moderate(string text)
    {
        const string digits = "0134578@$!";
        var lower = text.Normalize(NormalizationForm.FormD).ToLowerInvariant();
        var mapped = Regex.Replace(lower, @"[\u0300-\u036f]", "");
        mapped = Regex.Replace(mapped, "[0134578@$!]", m => "oieastbasi"[digits.IndexOf(m.Value[0])].ToString());
        var normalized = " " + Regex.Replace(mapped, "[^a-z]+", " ") + " ";
        var compact = normalized.Replace(" ", "");
        foreach (var word in Blocked)
        {
            var joined = word.Replace(" ", "");
            if (normalized.Contains(" " + word + " ") || joined.Length >= 6 && compact.Contains(joined))
                throw new RuleException("O texto contém palavras bloqueadas na comunidade.");
        }
    }

    public static string SingleLine(string value, int min, int max)
    {
        var text = Regex.Replace(Clean(value), @"\s+", " ").Trim();
        var count = text.EnumerateRunes().Count();
        if (count < min || count > max) throw new RuleException($"Use de {min} a {max} caracteres.");
        Moderate(text);
        return text;
    }

    public static CommunityArt Create(Guid author, PostInput input, DateTimeOffset now)
    {
        var title = SingleLine(input.Titulo, 3, 40);
        var value = Clean(input.Conteudo);
        int width = 0;
        switch (input.Tipo)
        {
            case "mira":
                value = value.Trim();
                if (value.Length > 400 || !Regex.IsMatch(value, @"\A0(;[A-Za-z0-9.\-]+)+\z") || !value.Contains(";P;"))
                    throw new RuleException("Confira o código de mira do Valorant.");
                break;
            case "clipe":
                value = ClipLinks.Parse(value);
                break;
            case "ascii":
                width = input.Jogo switch { "valorant" => 26, "lol" => 25, _ => throw new RuleException("Escolha o jogo.") };
                var lines = value.Trim('\n').Split('\n');
                if (lines.Length > (width == 26 ? 20 : 7) || lines.Any(s => s.EnumerateRunes().Count() != width))
                    throw new RuleException($"Cada linha precisa de {width} caracteres. Confira o limite do jogo.");
                Moderate(value);
                value = string.Join('\n', lines);
                break;
            default: throw new RuleException("Tipo inválido.");
        }
        return new CommunityArt
        {
            AuthorId = author,
            Title = title,
            Content = value,
            Width = width,
            Kind = input.Tipo,
            Game = width == 0 ? null : input.Jogo,
            CreatedAt = now
        };
    }

    public static void CheckQuota(IEnumerable<DateTimeOffset> dates, DateTimeOffset now, bool comment)
    {
        if (dates.Count() >= (comment ? 50 : 10)) throw new RuleException("Limite diário atingido.", 429);
        int seconds = comment ? 10 : 30;
        if (dates.Any(d => d > now.AddSeconds(-seconds)))
            throw new RuleException($"Aguarde {seconds} segundos entre envios.", 429);
    }
}
