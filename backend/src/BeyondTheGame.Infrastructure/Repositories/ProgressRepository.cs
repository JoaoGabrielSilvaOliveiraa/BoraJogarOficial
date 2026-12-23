using System.Text.Json;

namespace BeyondTheGame.Infrastructure.Repositories;

public sealed class ProgressRepository(GameDbContext db, UserManager<Player> accounts, TimeProvider clock) : IProgressRepository
{
    public Task<List<string>> DiscoveriesAsync(Guid id) => db.Discoveries.Where(x => x.UserId == id).OrderBy(x => x.FoundAt).Select(x => x.Secret).ToListAsync();
    public void Add(Discovery item) => db.Discoveries.Add(item);
    public async Task<int> StartsAsync(Guid user)
    {
        var start = clock.GetUtcNow().AddHours(-1);
        await db.Challenges.Where(c => c.StartedAt < start).ExecuteDeleteAsync();
        return await db.Challenges.CountAsync(c => c.UserId == user && c.StartedAt >= start);
    }
    public void Add(Challenge round) => db.Challenges.Add(round);
    public async Task<Challenge?> ConsumeAsync(Guid id, Guid user)
    {
        var query = db.Challenges.Where(c => c.Id == id && c.UserId == user);
        if (await query.Where(c => !c.Used).ExecuteUpdateAsync(s => s.SetProperty(c => c.Used, true)) == 0) return null;
        return await query.AsNoTracking().SingleOrDefaultAsync();
    }
    public Task<HighScore?> ScoreAsync(Guid user, string mode) => db.HighScores.FindAsync(user, mode).AsTask();
    public void Add(HighScore record) => db.HighScores.Add(record);
    public void Remove(HighScore record) => db.HighScores.Remove(record);

    public async Task<(List<ResultView> Top, int? Rank)> LeaderboardAsync(string mode, Guid? viewer)
    {
        var query = from s in db.HighScores
                    join u in db.Users on s.UserId equals u.Id
                    where s.Mode == mode && !u.Banned
                    select new { s, u.UserName, Key = mode == "mira" ? -s.Value : s.Value };
        var rows = await query.OrderBy(x => x.Key).ThenBy(x => x.s.CreatedAt).ThenBy(x => x.s.UserId).Take(20).ToListAsync();
        var mine = await query.FirstOrDefaultAsync(x => x.s.UserId == viewer);
        int? rank = mine == null ? null : 1 + await query.CountAsync(x => x.Key < mine.Key || (x.Key == mine.Key && x.s.CreatedAt < mine.s.CreatedAt));
        return (rows.Select(x => new ResultView(x.s.Value, JsonSerializer.Deserialize<JsonElement>(x.s.Details),
            x.s.CreatedAt.ToUnixTimeMilliseconds(), new(x.s.UserId, x.UserName!))).ToList(), rank);
    }

    public async Task<object> ExportAsync(Guid id)
    {
        var user = await db.Users.Where(u => u.Id == id).Select(u => new
        {
            u.Id,
            u.UserName,
            u.Email,
            u.Bio,
            u.RiotId,
            u.CreatedAt,
            u.LastLogin,
            u.TermsAcceptedAt,
            u.TermsVersion
        }).SingleAsync();
        return new
        {
            user,
            posts = await db.Arts.Where(p => p.AuthorId == id).Select(p => new { p.Id, p.Title, p.Content, p.Kind, p.Game, p.CreatedAt }).ToListAsync(),
            favorites = await db.Favorites.Where(f => f.UserId == id).ToListAsync(),
            likes = await db.Likes.Where(l => l.UserId == id).ToListAsync(),
            comments = await db.Comments.Where(c => c.UserId == id).ToListAsync(),
            reports = await db.Reports.Where(c => c.UserId == id).ToListAsync(),
            records = await db.HighScores.Where(c => c.UserId == id).ToListAsync(),
            discoveries = await DiscoveriesAsync(id)
        };
    }

    public async Task DeleteAccountAsync(Guid id, string password)
    {
        var user = await db.Users.FindAsync(id) ?? throw RuleException.Missing();
        if (!await accounts.CheckPasswordAsync(user, password)) throw new RuleException("Senha incorreta.");
        await db.PasswordResetTokens.Where(t => t.CreatedBy == id || t.UserId == id).ExecuteDeleteAsync();
        await db.AuditLogs.Where(l => l.UserId == id).ExecuteUpdateAsync(u => u.SetProperty(l => l.UserId, (Guid?)null));
        await db.AuditLogs.Where(l => l.Target == id.ToString()).ExecuteUpdateAsync(u => u.SetProperty(l => l.Target, "Conta excluída"));
        await db.Comments.Where(c => c.UserId == id).ExecuteDeleteAsync();
        await db.Reports.Where(c => c.UserId == id).ExecuteDeleteAsync();
        await db.Likes.Where(c => c.UserId == id).ExecuteDeleteAsync();
        if (!(await accounts.DeleteAsync(user)).Succeeded) throw new RuleException("Falha ao remover a conta.");
    }
}
