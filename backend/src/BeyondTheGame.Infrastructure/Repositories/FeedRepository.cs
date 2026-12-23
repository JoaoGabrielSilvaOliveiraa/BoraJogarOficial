namespace BeyondTheGame.Infrastructure.Repositories;

public sealed class FeedRepository(GameDbContext db, TimeProvider clock) : IFeedRepository
{
    public async Task<List<PostView>> ReadAsync(Guid? viewer, string? type = null, string? game = null,
        int page = 0, bool popular = false, Guid? author = null, bool reports = false, bool week = false, Guid? post = null)
    {
        var after = clock.GetUtcNow().AddDays(-7);
        var posts = db.Arts.AsNoTracking();
        if (type != null) posts = posts.Where(a => a.Kind == type);
        if (game != null) posts = posts.Where(a => a.Game == game || (a.Game == null && a.Width == (game == "lol" ? 25 : 26)));
        if (author != null) posts = posts.Where(a => a.AuthorId == author);
        if (post != null) posts = posts.Where(a => a.Id == post);
        posts = reports ? posts.Where(a => a.Reports.Any()) : posts.Where(a => !a.Hidden);
        if (week) posts = posts.Where(a => a.Likes.Any(l => l.CreatedAt > after));
        var joined = from a in posts
                     join u in db.Users on a.AuthorId equals u.Id
                     where reports || !u.Banned
                     select new { a, u.UserName, Total = a.Likes.Count, Week = a.Likes.Count(l => l.CreatedAt > after) };
        var ordered = week ? joined.OrderByDescending(x => x.Week).ThenByDescending(x => x.Total).ThenBy(x => x.a.CreatedAt)
            : reports ? joined.OrderByDescending(x => x.a.Hidden).ThenByDescending(x => x.a.Reports.Count)
            : popular ? joined.OrderByDescending(x => x.Total).ThenByDescending(x => x.a.CreatedAt)
            : joined.OrderByDescending(x => x.a.CreatedAt);
        var rows = await ordered.ThenBy(x => x.a.Id).Skip(page * 24).Take(week ? 1 : reports ? 100 : author != null ? 24 : 25)
            .Select(x => new
            {
                x.a,
                x.UserName,
                x.Total,
                x.Week,
                Comments = x.a.Comments.Count,
                Liked = x.a.Likes.Any(l => l.UserId == viewer)
            }).ToListAsync();
        var ids = rows.Select(x => x.a.Id).ToArray();
        var flags = reports ? await db.Reports.Where(x => ids.Contains(x.ArtId)).ToListAsync() : [];
        return rows.Select(x =>
        {
            var a = x.a;
            var reasons = flags.Where(r => r.ArtId == a.Id).Select(r => r.Reason).ToArray();
            bool legacy = a.Kind == "ascii" && a.Game == null;
            return new PostView(a.Id, a.Kind, legacy ? a.Width == 25 ? "lol" : "valorant" : a.Game,
                a.Title, legacy ? a.Content.Replace(' ', '\n') : a.Content, a.Thumbnail, x.Total, x.Comments, x.Liked,
                a.CreatedAt.ToUnixTimeMilliseconds(), new(a.AuthorId, x.UserName!), x.Week, a.Hidden, reasons.Length, reasons);
        }).ToList();
    }

    public async Task<MemberStats?> MemberAsync(Guid user)
    {
        var player = await db.Users.AsNoTracking().SingleOrDefaultAsync(p => p.Id == user && !p.Banned);
        if (player == null) return null;
        string role = await (from ur in db.UserRoles
                             join r in db.Roles on ur.RoleId equals r.Id
                             where ur.UserId == user
                             select r.Name!).SingleAsync();
        var first = await db.Users.OrderBy(x => x.CreatedAt).ThenBy(x => x.Id).Take(100).Select(x => x.Id).ToListAsync();
        var posts = db.Arts.Where(a => a.AuthorId == user && !a.Hidden);
        var counts = await posts.GroupBy(p => p.Kind).Select(g => new { Kind = g.Key, Total = g.Count() }).ToDictionaryAsync(g => g.Kind, g => g.Total);
        return new MemberStats(new(user, player.UserName!), player.CreatedAt, role, first.Contains(user) ? first.IndexOf(user) + 1 : 101,
            counts.GetValueOrDefault("mira"), counts.GetValueOrDefault("ascii"), counts.GetValueOrDefault("clipe"),
            await db.Likes.CountAsync(l => posts.Any(a => a.Id == l.ArtId)), await db.Comments.CountAsync(c => c.UserId == user),
            await db.HighScores.Where(s => s.UserId == user).ToListAsync());
    }

    public async Task<CommunityArt> LockPostAsync(Guid id, bool hidden = false) =>
        await db.Arts.FromSql($"SELECT * FROM [Arts] WITH (UPDLOCK,ROWLOCK) WHERE Id={id}")
            .Where(a => hidden || (!a.Hidden && db.Users.Any(u => u.Id == a.AuthorId && !u.Banned)))
            .SingleOrDefaultAsync() ?? throw RuleException.Missing();

    public async Task<List<CommentView>> CommentsAsync(Actor? actor, Guid id)
    {
        var post = await db.Arts.FirstOrDefaultAsync(a => a.Id == id && !a.Hidden &&
            db.Users.Any(u => u.Id == a.AuthorId && !u.Banned)) ?? throw RuleException.Missing();
        var rows = await (from c in db.Comments
                          join u in db.Users on c.UserId equals u.Id
                          where c.ArtId == id && !u.Banned
                          orderby c.CreatedAt
                          select new { c, u.UserName }).ToListAsync();
        return rows.Select(x => new CommentView(x.c.Id, x.c.Text, x.c.CreatedAt.ToUnixTimeMilliseconds(), new(x.c.UserId, x.UserName!),
            actor?.Id == x.c.UserId || actor?.Id == post.AuthorId || actor?.Role is Roles.Admin or Roles.Owner)).ToList();
    }
    public async Task<Comment> CommentAsync(Guid id) => await db.Comments.FindAsync(id) ?? throw RuleException.Missing();
    public async Task<bool> ToggleLikeAsync(Guid id, Guid user)
    {
        var like = await db.Likes.FindAsync(user, id);
        if (like == null) db.Likes.Add(new Like { UserId = user, ArtId = id, CreatedAt = clock.GetUtcNow() });
        else db.Likes.Remove(like);
        return like == null;
    }
    public Task<int> LikeCountAsync(Guid id) => db.Likes.CountAsync(l => l.ArtId == id);
    public Task<int> CommentCountAsync(Guid id) => db.Comments.CountAsync(l => l.ArtId == id);
    public Task<int> ReportCountAsync(Guid id) => db.Reports.CountAsync(l => l.ArtId == id);
    public Task<List<CommunityArt>> RecentPostsAsync(Guid user) =>
        db.Arts.Where(p => p.AuthorId == user && p.CreatedAt > clock.GetUtcNow().AddDays(-1)).ToListAsync();
    public Task<List<DateTimeOffset>> RecentCommentsAsync(Guid user) =>
        db.Comments.Where(p => p.UserId == user && p.CreatedAt > clock.GetUtcNow().AddDays(-1)).Select(c => c.CreatedAt).ToListAsync();
    public void Add(CommunityArt post) => db.Arts.Add(post);
    public void Add(Comment comment) => db.Comments.Add(comment);
    public void Remove(Comment comment) => db.Comments.Remove(comment);
    public async Task AddReportAsync(Report report)
    {
        if (await db.Reports.FindAsync(report.ArtId, report.UserId) != null) throw new RuleException("Você já denunciou essa publicação.", 409);
        db.Reports.Add(report);
    }
    public Task ClearReportsAsync(Guid id) => db.Reports.Where(r => r.ArtId == id).ExecuteDeleteAsync();
}
