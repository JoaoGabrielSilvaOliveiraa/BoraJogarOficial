using System.Text.Json;
using Microsoft.AspNetCore.RateLimiting;

namespace BeyondTheGame.API.Controllers;

[Authorize]
public sealed class ProgressController(ProgressService service) : GameController
{
    [HttpGet("achievements")]
    public async Task<IActionResult> Secrets() => Ok(new { found = await service.SecretsAsync(Player.Id), total = ProgressService.Secrets.Length });

    [HttpPost("achievements")]
    public Task<object> Unlock(AchievementInput input) => service.DiscoverAsync(Player.Id, input.Secret);

    [HttpPost("testes/{mode}/iniciar")]
    public Task<object> Start(string mode) => service.StartAsync(Player.Id, mode);

    [HttpPost("testes/{id:guid}/enviar")]
    public Task<object> Finish(Guid id, RoundInput input) => service.FinishAsync(Player.Id, id, input);

    [AllowAnonymous, HttpGet("testes/{mode}/ranking")]
    public Task<object> Ranking(string mode) => service.RankingAsync(mode, Current?.Id);

    [Authorize(Roles = Roles.Staff), HttpPost("mod/recordes/{id:guid}/apagar")]
    public Task Remove(Guid id, RecordInput input) => service.RemoveScoreAsync(Player.Id, id, input.Modo);

    [HttpGet("conta/dados")]
    public async Task<IActionResult> Export() => File(JsonSerializer.SerializeToUtf8Bytes(await service.ExportAsync(Player.Id),
        new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true }), "application/json", "BeyondTheGame.json");

    [HttpDelete("conta"), EnableRateLimiting("auth")]
    public Task Delete(DeleteInput input) => service.DeleteAccountAsync(Player.Id, input);
}
