namespace BeyondTheGame.Infrastructure.Repositories;

public sealed class CommunityRepository(GameDbContext db) : ICommunityRepository
{
    public Task<List<FounderView>> FoundersAsync() => db.Founders.OrderBy(f => f.Slug == "dio" ? 0 : f.Slug == "rion" ? 1 : 2)
        .Select(f => new FounderView(f.Slug, f.Name, f.Nick, f.Bio, f.Photo == null ? null : "/api/founders/" + f.Slug + "/photo")).ToListAsync();
    public Task<Founder?> FounderAsync(string slug) => db.Founders.FindAsync(slug).AsTask();
    public Task<Dictionary<string, string>> TextsAsync() => db.Texts.ToDictionaryAsync(t => t.Key, t => t.Value);
    public Task<PageText?> TextAsync(string key) => db.Texts.FindAsync(key).AsTask();
    public Task<List<MessageTemplate>> TemplatesAsync(bool showHidden) => db.Templates.AsNoTracking()
        .Where(t => showHidden || !t.Hidden).OrderBy(t => t.Position).ThenBy(t => t.Id).ToListAsync();
    public Task<MessageTemplate?> TemplateAsync(string id) => db.Templates.FindAsync(id).AsTask();
    public void Add(MessageTemplate template) => db.Templates.Add(template);
    public Task<List<string>> FavoritesAsync(Guid id) =>
        (from f in db.Favorites
         join t in db.Templates on f.TemplateId equals t.Id
         where f.UserId == id && !t.Hidden
         select t.Id).ToListAsync();

    public async Task SetFavoriteAsync(Guid id, string template, bool value)
    {
        var existing = await db.Favorites.FindAsync(id, template);
        if (existing is null && value) db.Favorites.Add(new Favorite { UserId = id, TemplateId = template });
        if (existing is not null && !value) db.Favorites.Remove(existing);
    }

    public Task<List<ArtView>> ArtsAsync(Guid? userId) =>
        (from a in db.Arts
         join p in db.Users on a.AuthorId equals p.Id
         where a.Kind == "ascii" && !a.Hidden && !p.Banned
         orderby a.CreatedAt descending
         select new ArtView(a.Id, a.Title, a.Content.Replace("\n", " "), a.Width, p.UserName!, a.AuthorId == userId,
             a.Likes.Count, a.Likes.Any(l => l.UserId == userId))).ToListAsync();

    public void Add(CommunityArt art) => db.Arts.Add(art);
    public Task<CommunityArt?> ArtAsync(Guid id) => db.Arts.FindAsync(id).AsTask();
    public void Remove(CommunityArt art) => db.Arts.Remove(art);
    public async Task SetLikeAsync(Guid userId, Guid artId, bool value)
    {
        var existing = await db.Likes.FindAsync(userId, artId);
        if (existing is null && value) db.Likes.Add(new Like { UserId = userId, ArtId = artId });
        if (existing is not null && !value) db.Likes.Remove(existing);
    }
}
