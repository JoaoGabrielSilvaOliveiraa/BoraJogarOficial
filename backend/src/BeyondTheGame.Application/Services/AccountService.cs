using System.Security.Cryptography;
using System.Text;

namespace BeyondTheGame.Application.Services;

public sealed class AccountService(IAccountRepository accounts, IUnitOfWork work, TimeProvider clock)
{
    private static string Hash(string code) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(code)));
    private static RuleException InvalidCode() => new("Código inválido, expirado ou já utilizado.");

    public async Task RegisterAsync(RegisterRequest input)
    {
        if (input.Password != input.ConfirmPassword) throw new RuleException("As senhas não conferem.");
        if (!input.AcceptTerms) throw new RuleException("Aceite os termos e a política de privacidade.");
        Guid id = default;
        await work.ExecuteAsync(async () =>
        {
            id = await accounts.RegisterAsync(input);
            work.Audit(id, "Conta criada", id.ToString());
        });
        await accounts.SignInAsync(id, false);
    }

    public async Task LoginAsync(LoginRequest input)
    {
        var id = await accounts.AuthenticateAsync(input);
        await accounts.SignInAsync(id, input.Remember);
    }

    public Task LogoutAsync() => accounts.SignOutAsync();
    public Task<Profile> ProfileAsync(Guid id) => accounts.ProfileAsync(id);
    public Task UpdateAsync(Guid id, ProfileRequest request) => accounts.UpdateAsync(id, request);

    private async Task<Actor> ManagedAsync(Actor actor, Guid id, bool allowBanned = false)
    {
        var target = await accounts.LockAsync(id, allowBanned);
        if (actor.Id == id || !Roles.CanManage(actor.Role, target.Role)) throw RuleException.Forbidden();
        return target;
    }

    private async Task InvalidateAsync(Guid id)
    {
        await accounts.RevokeTokensAsync(id, clock.GetUtcNow());
        await accounts.RevokeAsync(id);
    }

    public Task SetAdminAsync(Actor actor, Guid id, string role) => work.ExecuteAsync(async () =>
    {
        if (actor.Role != Roles.Owner || role is not (Roles.Admin or Roles.User)) throw RuleException.Forbidden();
        var target = await ManagedAsync(actor, id);
        if (target.Role == role) return;
        await accounts.ChangeRoleAsync(target, role);
        await InvalidateAsync(id);
        work.Audit(actor.Id, "Permissão alterada para " + role, id.ToString());
    });

    // Only the local maintenance command can call this operation.
    public Task GrantOwnerAsync(Guid id) => work.ExecuteAsync(async () =>
    {
        var target = await accounts.LockAsync(id);
        if (target.Role == Roles.Owner) return;
        await accounts.ChangeRoleAsync(target, Roles.Owner);
        await InvalidateAsync(id);
        work.Audit(null, "Proprietário definido no servidor", id.ToString());
    });

    public Task BanAsync(Actor actor, Guid id, BanRequest request) => work.ExecuteAsync(async () =>
    {
        await ManagedAsync(actor, id, true);
        if (request.Banned && string.IsNullOrWhiteSpace(request.Reason)) throw new RuleException("Informe o motivo.");
        await accounts.BanAsync(id, request.Banned, request.Banned ? request.Reason!.Trim() : null);
        await InvalidateAsync(id);
        work.Audit(actor.Id, request.Banned ? "Banimento" : "Banimento removido", id.ToString());
    });

    public Task RevokeAsync(Actor actor, Guid id) => work.ExecuteAsync(async () =>
    {
        await ManagedAsync(actor, id);
        await InvalidateAsync(id);
        work.Audit(actor.Id, "Sessões e códigos revogados", id.ToString());
    });

    public async Task<RecoveryCode> IssueCodeAsync(Actor? actor, Guid id)
    {
        var code = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        var now = clock.GetUtcNow();
        var expires = now.AddMinutes(15);
        await work.ExecuteAsync(async () =>
        {
            if (actor is null) await accounts.LockAsync(id); // Server console only
            else await ManagedAsync(actor, id);
            await accounts.RevokeTokensAsync(id, now);
            accounts.AddToken(new PasswordResetToken
            {
                CreatedAt = now,
                ExpiresAt = expires,
                TokenHash = Hash(code),
                UserId = id,
                CreatedBy = actor?.Id
            });
            work.Audit(actor?.Id, "Código de recuperação emitido", id.ToString());
        });
        return new(code, expires);
    }

    public async Task ResetAsync(ResetRequest input)
    {
        if (input.Password != input.ConfirmPassword) throw new RuleException("As senhas não conferem.");
        var hash = Hash(input.Code.Trim().ToUpperInvariant());
        var id = await accounts.FindTokenAsync(hash) ?? throw InvalidCode();
        await work.ExecuteAsync(async () =>
        {
            await accounts.LockAsync(id);
            var now = clock.GetUtcNow();
            if (!await accounts.ConsumeTokenAsync(hash, now)) throw InvalidCode();
            await accounts.ResetAsync(id, input.Password);
            await accounts.RevokeTokensAsync(id, now);
            work.Audit(id, "Senha redefinida", id.ToString());
        });
    }
}
