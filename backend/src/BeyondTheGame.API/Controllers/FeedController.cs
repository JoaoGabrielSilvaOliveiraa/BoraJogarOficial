namespace BeyondTheGame.API.Controllers;

public sealed class FeedController(FeedService feed, CommunityService community, AccountService accounts) : GameController
{
    [HttpGet("posts")]
    public Task<object> List(string? tipo, string? jogo, string? ordem, int pagina = 0) =>
        feed.BrowseAsync(Current?.Id, tipo, jogo, ordem, pagina);

    [Authorize, HttpPost("posts")]
    public async Task<IActionResult> Publish(PostInput input) => Ok(new { post = await feed.PublishAsync(Player.Id, input) });

    [Authorize, HttpDelete("posts/{id:guid}")]
    public Task Delete(Guid id) => community.DeleteAsync(Player, id);

    [Authorize, HttpPost("posts/{id:guid}/curtir")]
    public Task<object> Toggle(Guid id) => feed.LikeAsync(Player.Id, id);

    [Authorize, HttpPost("posts/{id:guid}/denunciar")]
    public Task Report(Guid id, ReportInput input) => feed.FlagAsync(Player.Id, id, input.Motivo);

    [HttpGet("posts/{id:guid}/comentarios")]
    public async Task<IActionResult> Comments(Guid id) => Ok(new { comentarios = await feed.CommentsAsync(Current, id) });

    [Authorize, HttpPost("posts/{id:guid}/comentarios")]
    public async Task<IActionResult> Comment(Guid id, CommentInput input) => Ok(new { comentario = await feed.CommentAsync(Player, id, input.Texto) });

    [Authorize, HttpDelete("comentarios/{id:guid}")]
    public Task RemoveComment(Guid id) => feed.RemoveCommentAsync(Player, id);

    [HttpGet("usuarios/{id:guid}")]
    public async Task<IActionResult> Profile(Guid id) => Ok(new { perfil = await feed.ProfileAsync(Current?.Id, id) });

    [HttpGet("destaques")]
    public async Task<IActionResult> Highlights() => Ok(new { destaques = await feed.HighlightsAsync(Current?.Id) });

    [Authorize(Roles = Roles.Staff), HttpGet("mod/denuncias")]
    public async Task<IActionResult> Reports() => Ok(new { posts = await feed.ReportsAsync(Player.Id) });

    [Authorize(Roles = Roles.Staff), HttpPost("mod/posts/{id:guid}/liberar")]
    public Task Release(Guid id) => feed.ReleaseAsync(Player.Id, id);

    [Authorize(Roles = Roles.Staff), HttpPost("mod/usuarios/{id:guid}/banir")]
    public Task Ban(Guid id, ReportInput input) => accounts.BanAsync(Player, id, new(true, input.Motivo));
}
