using BeyondTheGame.Domain.Entities;

namespace BeyondTheGame.API.Controllers;

[Authorize(Roles = Roles.Staff)]
public sealed class AdminController(AdminService admin, AccountService accounts, CommunityService community) : GameController
{
    [HttpGet("admin/users")]
    public Task<UserPage> Users([FromQuery] string? q, [FromQuery] int page = 1) => admin.SearchAsync(q, page);

    [HttpGet("admin/dashboard")]
    public Task<Dashboard> Dashboard() => admin.DashboardAsync();

    [HttpGet("admin/logs")]
    public Task<IEnumerable<LogEntry>> Logs() => admin.LogsAsync();

    [HttpPut("admin/users/{id:guid}/role"), Authorize(Roles = Roles.Owner)]
    public Task Role(Guid id, RoleRequest request) => accounts.SetAdminAsync(Player, id, request.Role);

    [HttpPut("admin/users/{id:guid}/ban")]
    public Task Ban(Guid id, BanRequest request) => accounts.BanAsync(Player, id, request);

    [HttpPost("admin/users/{id:guid}/revoke")]
    public Task Revoke(Guid id) => accounts.RevokeAsync(Player, id);

    [HttpPost("admin/users/{id:guid}/recovery")]
    public Task<RecoveryCode> Recovery(Guid id) => accounts.IssueCodeAsync(Player, id);

    [HttpPut("admin/texts/{key}")]
    public Task Text(string key, TextEdit input) => community.EditTextAsync(Player, key, input);

    [HttpGet("admin/templates")]
    public Task<List<MessageTemplate>> Templates() => community.TemplatesAsync(true);

    [HttpPut("admin/templates/{id}")]
    public Task Edit(string id, ModelEdit input) => community.EditModelAsync(Player, id, input);

    [HttpPost("admin/templates")]
    public async Task<IActionResult> Duplicate(NewModel input) => Ok(new { id = await community.DuplicateAsync(Player, input) });
}
