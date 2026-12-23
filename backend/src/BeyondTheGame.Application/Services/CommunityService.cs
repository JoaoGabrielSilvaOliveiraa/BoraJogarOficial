using System.Text.RegularExpressions;

namespace BeyondTheGame.Application.Services;

public sealed class CommunityService(ICommunityRepository repo, IUnitOfWork work, FeedService feed)
{
    public Task<List<FounderView>> FoundersAsync() => repo.FoundersAsync();
    public async Task<byte[]> PhotoAsync(string slug) => (await repo.FounderAsync(slug))?.Photo ?? throw RuleException.Missing();
    public Task<Dictionary<string, string>> TextsAsync() => repo.TextsAsync();
    public Task<List<MessageTemplate>> TemplatesAsync(bool showHidden = false) => repo.TemplatesAsync(showHidden);
    public Task<List<string>> FavoritesAsync(Guid user) => repo.FavoritesAsync(user);
    public Task<List<ArtView>> ArtsAsync(Guid? user) => repo.ArtsAsync(user);

    public async Task EditFounderAsync(Actor actor, string slug, FounderEdit input)
    {
        var person = await repo.FounderAsync(slug) ?? throw RuleException.Missing();
        if (input.Photo is not null && !PublicationRules.IsJpeg(input.Photo)) throw new RuleException("Use uma foto JPG de até 2 MB.");
        person.Bio = input.Bio.Trim();
        person.Photo = input.RemovePhoto ? null : input.Photo ?? person.Photo;
        work.Audit(actor.Id, "Perfil de fundador atualizado", slug);
        await work.CommitAsync();
    }

    public async Task EditTextAsync(Actor actor, string key, TextEdit input)
    {
        var text = await repo.TextAsync(key) ?? throw RuleException.Missing();
        if (text.Key == "invite")
        {
            if (actor.Role != Roles.Owner) throw RuleException.Forbidden();
            if (!Regex.IsMatch(input.Value.Trim(), @"\Ahttps://(discord\.com/invite/|discord\.gg/)[a-zA-Z0-9_-]{2,80}\z"))
                throw new RuleException("Use um convite válido de discord.gg ou discord.com/invite.");
        }
        text.Value = input.Value.Trim();
        work.Audit(actor.Id, "Texto do site atualizado", text.Key);
        await work.CommitAsync();
    }

    public async Task EditModelAsync(Actor actor, string id, ModelEdit input)
    {
        var template = await repo.TemplateAsync(id) ?? throw RuleException.Missing();
        template.Name = input.Name.Trim();
        template.Category = input.Category.Trim();
        template.Top = input.Top;
        template.Middle = input.Middle;
        template.Bottom = input.Bottom;
        template.Hidden = input.Hidden;
        work.Audit(actor.Id, "Modelo editado", id);
        await work.CommitAsync();
    }

    public async Task<string> DuplicateAsync(Actor actor, NewModel input)
    {
        var source = await repo.TemplateAsync(input.Source) ?? throw RuleException.Missing();
        var template = new MessageTemplate
        {
            Id = Guid.NewGuid().ToString("N"),
            Name = input.Name.Trim(),
            Category = source.Category,
            Type = source.Type,
            Game = source.Game,
            Position = source.Position,
            Hidden = true,
            Art = source.Art,
            Top = source.Top,
            Middle = source.Middle,
            Bottom = source.Bottom,
            Progress = source.Progress
        };
        repo.Add(template);
        work.Audit(actor.Id, "Modelo criado", template.Id);
        await work.CommitAsync();
        return template.Id;
    }

    public async Task SetFavoriteAsync(Guid id, string template, bool value)
    {
        if (await repo.TemplateAsync(template) is not { Hidden: false }) throw RuleException.Missing();
        await repo.SetFavoriteAsync(id, template, value);
        await work.CommitAsync();
    }

    public async Task PublishAsync(Guid id, ArtEdit input)
    {
        if (!PublicationRules.IsValidArt(input.Content, input.Width)) throw new RuleException("Confira o tamanho e o formato da arte.");
        FeedRules.Moderate(input.Title + " " + input.Content);
        await feed.SaveAsync(new CommunityArt { AuthorId = id, Title = input.Title.Trim(), Content = input.Content, Width = input.Width });
    }

    public async Task LikeAsync(Guid id, Guid art, bool value)
    {
        if (await repo.ArtAsync(art) is not { Hidden: false, Kind: "ascii" }) throw RuleException.Missing();
        await repo.SetLikeAsync(id, art, value);
        await work.CommitAsync();
    }

    public async Task DeleteAsync(Actor actor, Guid id)
    {
        var art = await repo.ArtAsync(id) ?? throw RuleException.Missing();
        if (actor.Id != art.AuthorId && actor.Role is not (Roles.Owner or Roles.Admin)) throw RuleException.Forbidden();
        repo.Remove(art);
        work.Audit(actor.Id, "Arte removida", id.ToString());
        await work.CommitAsync();
    }
}
