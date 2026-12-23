namespace BeyondTheGame.Application.Interfaces;

public interface ICommunityRepository
{
    Task<List<FounderView>> FoundersAsync();
    Task<Founder?> FounderAsync(string slug);
    Task<Dictionary<string, string>> TextsAsync();
    Task<PageText?> TextAsync(string key);
    Task<List<MessageTemplate>> TemplatesAsync(bool showHidden);
    Task<MessageTemplate?> TemplateAsync(string id);
    void Add(MessageTemplate template);
    Task<List<string>> FavoritesAsync(Guid id);
    Task SetFavoriteAsync(Guid id, string template, bool value);
    Task<List<ArtView>> ArtsAsync(Guid? userId);
    void Add(CommunityArt art);
    Task<CommunityArt?> ArtAsync(Guid id);
    void Remove(CommunityArt art);
    Task SetLikeAsync(Guid userId, Guid artId, bool value);
}
