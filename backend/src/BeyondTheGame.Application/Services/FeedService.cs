using System.Text.Json;

namespace BeyondTheGame.Application.Services;

public sealed class FeedService(IFeedRepository repo, IAccountRepository accounts, IUnitOfWork work,
    ICommunityNotifications notifications, TimeProvider clock)
{
    public async Task<object> BrowseAsync(Guid? viewer, string? type, string? game, string? order, int page)
    {
        var rows = await repo.ReadAsync(viewer, type is "clipe" or "ascii" ? type : "mira",
            game is "lol" or "valorant" ? game : null, Math.Clamp(page, 0, 500), order == "curtidas");
        return new { posts = rows.Take(24), temMais = rows.Count > 24 };
    }
    public async Task<List<PostView>> HighlightsAsync(Guid? viewer)
    {
        List<PostView> posts = [];
        foreach (var kind in new[] { "clipe", "mira", "ascii" })
            posts.AddRange(await repo.ReadAsync(viewer, kind, week: true));
        return posts;
    }

    public async Task<PostView> PublishAsync(Guid author, PostInput input)
    {
        var item = FeedRules.Create(author, input, clock.GetUtcNow());
        await SaveAsync(item);
        return (await repo.ReadAsync(author, post: item.Id)).First();
    }

    public async Task SaveAsync(CommunityArt post)
    {
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(post.AuthorId);
            var recent = await repo.RecentPostsAsync(post.AuthorId);
            if (recent.Any(x => x.Content.Replace('\n', ' ') == post.Content.Replace('\n', ' ')))
                throw new RuleException("Você já publicou isso.", 409);
            FeedRules.CheckQuota(recent.Select(x => x.CreatedAt), clock.GetUtcNow(), false);
            if (post.Kind == "clipe") post.Thumbnail = await notifications.ThumbnailAsync(post.Content);
            repo.Add(post);
        });
        await notifications.NotifyAsync(post, false);
    }

    public async Task<object> LikeAsync(Guid user, Guid id)
    {
        bool liked = false;
        int count = 0;
        await work.ExecuteAsync(async () =>
        {
            await repo.LockPostAsync(id);
            liked = await repo.ToggleLikeAsync(id, user);
            count = await repo.LikeCountAsync(id) + (liked ? 1 : -1);
        });
        return new { curtiu = liked, curtidas = count };
    }

    public Task<List<CommentView>> CommentsAsync(Actor? actor, Guid id) => repo.CommentsAsync(actor, id);
    public async Task<CommentView> CommentAsync(Actor actor, Guid id, string text)
    {
        var now = clock.GetUtcNow();
        var comment = new Comment { ArtId = id, UserId = actor.Id, Text = FeedRules.SingleLine(text, 1, 280), CreatedAt = now };
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(actor.Id);
            await repo.LockPostAsync(id);
            FeedRules.CheckQuota(await repo.RecentCommentsAsync(actor.Id), now, true);
            if (await repo.CommentCountAsync(id) >= 200) throw new RuleException("Limite de 200 comentários atingido.", 409);
            repo.Add(comment);
        });
        var player = await accounts.ProfileAsync(actor.Id);
        return new(comment.Id, comment.Text, now.ToUnixTimeMilliseconds(), new(actor.Id, player.Username), true);
    }
    public Task RemoveCommentAsync(Actor actor, Guid id) => work.ExecuteAsync(async () =>
    {
        var comment = await repo.CommentAsync(id);
        var post = await repo.LockPostAsync(comment.ArtId, true);
        if (actor.Id != comment.UserId && actor.Id != post.AuthorId && actor.Role == Roles.User) throw RuleException.Forbidden();
        repo.Remove(comment);
        work.Audit(actor.Id, "Comentário removido", id.ToString());
    });

    public async Task FlagAsync(Guid user, Guid id, string reason)
    {
        if (reason is not ("ofensivo" or "nsfw" or "spam" or "outro")) throw new RuleException("Escolha o motivo da denúncia.");
        CommunityArt post = null!;
        int total = 0;
        await work.ExecuteAsync(async () =>
        {
            post = await repo.LockPostAsync(id);
            if (post.AuthorId == user) throw new RuleException("Não dá pra denunciar a própria publicação.");
            await repo.AddReportAsync(new Report { UserId = user, ArtId = id, Reason = reason, CreatedAt = clock.GetUtcNow() });
            total = await repo.ReportCountAsync(id) + 1;
            if (total >= 3) post.Hidden = true;
        });
        await notifications.NotifyAsync(post, true, reason, total);
    }
    public Task<List<PostView>> ReportsAsync(Guid viewer) => repo.ReadAsync(viewer, reports: true);
    public Task ReleaseAsync(Guid actor, Guid id) => work.ExecuteAsync(async () =>
    {
        var post = await repo.LockPostAsync(id, true);
        await repo.ClearReportsAsync(id);
        post.Hidden = false;
        work.Audit(actor, "Publicação liberada", id.ToString());
    });

    public async Task<object> ProfileAsync(Guid? viewer, Guid id)
    {
        var m = await repo.MemberAsync(id) ?? throw RuleException.Missing();
        var highlights = await HighlightsAsync(viewer);
        var badges = Badges.For(m, highlights.Any(p => p.Autor.Id == id));
        return new
        {
            id,
            m.Profile.Nome,
            m.Profile.Avatar,
            desde = m.Created.ToUnixTimeMilliseconds(),
            papel = m.Role switch { Roles.Owner => "admin", Roles.Admin => "mod", _ => "membro" },
            selos = badges,
            todosSelos = Badges.Total,
            numeros = new { publicacoes = m.Sights + m.Clips + m.Drawings, curtidas = m.Likes, comentarios = m.Comments },
            recordes = m.Scores.ToDictionary(x => x.Mode, x => new { valor = x.Value, detalhe = JsonSerializer.Deserialize<JsonElement>(x.Details) }),
            posts = await repo.ReadAsync(viewer, author: id)
        };
    }
}
