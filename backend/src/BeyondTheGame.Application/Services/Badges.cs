namespace BeyondTheGame.Application.Services;

public static class Badges
{
    public const int Total = 12;
    public static List<Badge> For(MemberStats m, bool featured)
    {
        List<Badge> badges = [];
        void Award(bool earned, string key, string icon, string title, string hint)
        {
            if (earned) badges.Add(new(key, icon, title, hint));
        }
        Award(m.Role == Roles.Owner, "fundador", "👑", "Fundador", "Criou o Reino do Bora Jogar");
        Award(m.Role == Roles.Admin, "moderacao", "🛡️", "Moderação", "Cuida da comunidade");
        Award(m.Position <= 100, "pioneiro", "🌱", "Pioneiro", "Uma das 100 primeiras contas do site");
        Award(m.Sights > 0, "mira", "🎯", "Criador de miras", "Publicou uma mira");
        Award(m.Drawings > 0, "artista", "🎨", "Artista", "Publicou um desenho ASCII");
        Award(m.Clips > 0, "cineasta", "🎬", "Cineasta", "Publicou um clipe");
        Award(m.Likes >= 10, "querido", "❤️", "Querido do Reino", "Recebeu 10 curtidas");
        Award(m.Likes >= 100, "lenda", "🔥", "Lenda do Reino", "Recebeu 100 curtidas");
        Award(featured, "destaque", "⭐", "Destaque da semana", "Tem um post em destaque agora");
        Award(m.Comments >= 10, "papo", "💬", "Bom de papo", "Fez 10 comentários");
        Award(m.Scores.Any(x => x.Mode == "reflexo" && x.Value <= 200), "relampago", "⚡", "Reflexo relâmpago", "Média de 200 ms ou menos");
        Award(m.Scores.Any(x => x.Mode == "mira" && x.Value >= 250), "aguia", "🦅", "Olho de águia", "250 pontos ou mais no teste de mira");
        return badges;
    }
}
