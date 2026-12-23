using BeyondTheGame.Domain.Entities;
using Microsoft.AspNetCore.RateLimiting;

namespace BeyondTheGame.API.Controllers;

public sealed class CommunityController(CommunityService community) : GameController
{
    [HttpGet("founders")]
    public Task<List<FounderView>> Founders() => community.FoundersAsync();

    [HttpGet("founders/{slug}/photo")]
    public async Task<IActionResult> Photo(string slug) => File(await community.PhotoAsync(slug), "image/jpeg");

    [Authorize(Roles = Roles.Staff), HttpPut("founders/{slug}"), RequestSizeLimit(3_000_000)]
    public Task Edit(string slug, FounderEdit input) => community.EditFounderAsync(Player, slug, input);

    [HttpGet("texts")]
    public Task<Dictionary<string, string>> Texts() => community.TextsAsync();

    [HttpGet("templates")]
    public Task<List<MessageTemplate>> Templates() => community.TemplatesAsync();

    [Authorize, HttpGet("favorites")]
    public Task<List<string>> Favorites() => community.FavoritesAsync(Player.Id);

    [Authorize, HttpPut("favorites/{id}")]
    public Task Favorite(string id) => community.SetFavoriteAsync(Player.Id, id, true);

    [Authorize, HttpDelete("favorites/{id}")]
    public Task Unfavorite(string id) => community.SetFavoriteAsync(Player.Id, id, false);

    [HttpGet("arts")]
    public Task<List<ArtView>> Gallery() => community.ArtsAsync(Current?.Id);

    [Authorize, HttpPost("arts"), EnableRateLimiting("art")]
    public Task Publish(ArtEdit input) => community.PublishAsync(Player.Id, input);

    [Authorize, HttpDelete("arts/{id:guid}")]
    public Task Delete(Guid id) => community.DeleteAsync(Player, id);

    [Authorize, HttpPut("arts/{id:guid}/like")]
    public Task Like(Guid id) => community.LikeAsync(Player.Id, id, true);

    [Authorize, HttpDelete("arts/{id:guid}/like")]
    public Task Unlike(Guid id) => community.LikeAsync(Player.Id, id, false);
}
