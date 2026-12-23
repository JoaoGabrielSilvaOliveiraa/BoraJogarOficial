using System.Security.Cryptography;
using System.Text.Json;

namespace BeyondTheGame.Application.Services;

public sealed class ProgressService(IProgressRepository repo, IAccountRepository accounts, IUnitOfWork work, TimeProvider clock)
{
    public static readonly string[] Secrets = ["dragao","gg","ace","penta","clutch","bora","rion","menos20","ff","baron",
        "ward","spike","zumbi","creeper","headshot","gank","lag","quack","nerf","konami","afk","dio","jeen","estrela","zawarudo","roadroller"];
    public Task<List<string>> SecretsAsync(Guid user) => repo.DiscoveriesAsync(user);
    public async Task<object> DiscoverAsync(Guid user, string secret)
    {
        if (!Secrets.Contains(secret)) throw RuleException.Missing();
        List<string> found = [];
        var earned = false;
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(user);
            found = await repo.DiscoveriesAsync(user);
            if (found.Contains(secret)) return;
            if (secret == "roadroller" && !found.Contains("zawarudo"))
                throw new RuleException("Descubra ZA WARUDO primeiro.", 409);
            repo.Add(new Discovery { UserId = user, Secret = secret, FoundAt = clock.GetUtcNow() });
            earned = true;
            found.Add(secret);
        });
        return new { found, earned, total = Secrets.Length };
    }
    public async Task<object> StartAsync(Guid user, string mode)
    {
        ChallengeRules.ValidateMode(mode);
        var game = new Challenge { UserId = user, Mode = mode, Seed = BitConverter.ToUInt32(RandomNumberGenerator.GetBytes(4)), StartedAt = clock.GetUtcNow() };
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(user);
            if (await repo.StartsAsync(user) >= 60) throw new RuleException("Limite de 60 partidas por hora.", 429);
            repo.Add(game);
        });
        return new
        {
            partida = game.Id,
            semente = game.Seed,
            esperas = mode == "reflexo" ? ChallengeRules.Delays(game.Seed) : null,
            alvos = mode == "mira" ? ChallengeRules.Targets(game.Seed) : null
        };
    }
    public async Task<object> FinishAsync(Guid user, Guid id, RoundInput input)
    {
        // Consume atomically even when submitted times are invalid.
        var game = await repo.ConsumeAsync(id, user) ?? throw new RuleException("Essa partida já foi usada ou expirou.", 410);
        var (value, details) = ChallengeRules.Score(game, input, clock.GetUtcNow());
        int? previous = null;
        bool best = false;
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(user);
            var score = await repo.ScoreAsync(user, game.Mode);
            previous = score?.Value;
            best = score == null || (game.Mode == "reflexo" ? value < score.Value : value > score.Value);
            if (!best) return;
            if (score == null) repo.Add(score = new HighScore { Mode = game.Mode, UserId = user });
            score.Value = value;
            score.CreatedAt = clock.GetUtcNow();
            score.Details = JsonSerializer.Serialize(details);
        });
        return new { valor = value, detalhe = details, recorde = best, anterior = previous };
    }
    public async Task<object> RankingAsync(string mode, Guid? user)
    {
        ChallengeRules.ValidateMode(mode);
        var (top, position) = await repo.LeaderboardAsync(mode, user);
        var mine = user == null ? null : await repo.ScoreAsync(user.Value, mode);
        return new { modo = mode, ranking = top, meu = mine == null ? null : new { valor = mine.Value, detalhe = JsonSerializer.Deserialize<JsonElement>(mine.Details), posicao = position } };
    }
    public Task RemoveScoreAsync(Guid actor, Guid id, string mode) => work.ExecuteAsync(async () =>
    {
        ChallengeRules.ValidateMode(mode);
        var score = await repo.ScoreAsync(id, mode) ?? throw RuleException.Missing();
        repo.Remove(score);
        work.Audit(actor, "Recorde removido · " + mode, id.ToString());
    });
    public Task<object> ExportAsync(Guid id) => repo.ExportAsync(id);
    public async Task DeleteAccountAsync(Guid id, DeleteInput input)
    {
        if (input.Confirmation != "APAGAR") throw new RuleException("Digite APAGAR para confirmar.");
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(id);
            await repo.DeleteAccountAsync(id, input.Password);
            work.Audit(null, "Exclusão pelo titular", "Conta excluída");
        });
        await accounts.SignOutAsync();
    }
}
