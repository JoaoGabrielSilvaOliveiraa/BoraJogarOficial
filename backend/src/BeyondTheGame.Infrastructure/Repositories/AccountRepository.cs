namespace BeyondTheGame.Infrastructure.Repositories;

public sealed class AccountRepository(GameDbContext db, UserManager<Player> users, SignInManager<Player> sessions,
    TimeProvider clock) : IAccountRepository
{
    private static void Ensure(IdentityResult result)
    {
        if (result.Succeeded) return;
        if (result.Errors.Any(e => e.Code.StartsWith("Password", StringComparison.Ordinal)))
            throw new RuleException("Use pelo menos 10 caracteres, com letra maiúscula, minúscula e número.");
        if (result.Errors.Any(e => e.Code.StartsWith("Duplicate", StringComparison.Ordinal)))
            throw new RuleException("Apelido ou e-mail já cadastrado.", 409);
        throw new RuleException("Não foi possível salvar a conta. Confira os dados e tente novamente.");
    }

    private async Task<Player> GetAsync(Guid id) => await db.Users.FindAsync(id) ?? throw RuleException.Missing();

    public async Task<Guid> RegisterAsync(RegisterRequest input)
    {
        var now = clock.GetUtcNow();
        var user = new Player
        {
            Id = Guid.NewGuid(),
            UserName = input.Username,
            Email = input.Email.Trim(),
            TermsAcceptedAt = now,
            CreatedAt = now,
            LastLogin = now
        };
        Ensure(await users.CreateAsync(user, input.Password));
        Ensure(await users.AddToRoleAsync(user, Roles.User));
        return user.Id;
    }

    public async Task<Guid> AuthenticateAsync(LoginRequest input)
    {
        var login = input.Login.Trim();
        var user = login.Contains('@') ? await users.FindByEmailAsync(login) : await users.FindByNameAsync(login);
        if (user is null || user.Banned || !(await sessions.CheckPasswordSignInAsync(user, input.Password, true)).Succeeded)
            throw new RuleException("Login inválido ou conta bloqueada. Após 5 erros, aguarde 15 minutos.", 401);
        user.LastLogin = clock.GetUtcNow();
        Ensure(await users.UpdateAsync(user));
        return user.Id;
    }

    public async Task SignInAsync(Guid id, bool remember) => await sessions.SignInAsync(await GetAsync(id), remember);
    public Task SignOutAsync() => sessions.SignOutAsync();
    public async Task<Profile> ProfileAsync(Guid id)
    {
        var user = await GetAsync(id);
        return new(id, user.UserName!, user.Bio, user.RiotId, user.Email!);
    }

    public async Task UpdateAsync(Guid id, ProfileRequest request)
    {
        var user = await GetAsync(id);
        user.Bio = request.Bio.Trim();
        user.RiotId = request.RiotId.Trim();
        Ensure(await users.UpdateAsync(user));
    }

    public async Task<Actor> LockAsync(Guid id, bool allowBanned = false)
    {
        // Serialize role, session and recovery operations per target, inside the current transaction.
        var player = await db.Users.FromSql($"SELECT * FROM [Identity].[Users] WITH (UPDLOCK, ROWLOCK) WHERE Id={id}")
            .SingleOrDefaultAsync() ?? throw RuleException.Missing();
        if (!allowBanned && player.Banned) throw RuleException.Forbidden();
        return new(id, (await users.GetRolesAsync(player)).Single());
    }

    public async Task ChangeRoleAsync(Actor target, string role)
    {
        var user = await GetAsync(target.Id);
        Ensure(await users.RemoveFromRoleAsync(user, target.Role));
        Ensure(await users.AddToRoleAsync(user, role));
    }

    public async Task BanAsync(Guid id, bool banned, string? reason)
    {
        var user = await GetAsync(id);
        user.Banned = banned;
        user.BanReason = reason;
        Ensure(await users.UpdateAsync(user));
    }

    public async Task RevokeAsync(Guid id) => Ensure(await users.UpdateSecurityStampAsync(await GetAsync(id)));

    public async Task ResetAsync(Guid id, string password)
    {
        var user = await GetAsync(id);
        var internalToken = await users.GeneratePasswordResetTokenAsync(user);
        Ensure(await users.ResetPasswordAsync(user, internalToken, password));
        Ensure(await users.ResetAccessFailedCountAsync(user));
        Ensure(await users.SetLockoutEndDateAsync(user, null));
    }

    public void AddToken(PasswordResetToken token) => db.PasswordResetTokens.Add(token);
    public Task<Guid?> FindTokenAsync(string hash) => db.PasswordResetTokens.Where(x => x.TokenHash == hash)
        .Select(x => (Guid?)x.UserId).SingleOrDefaultAsync();
    public async Task<bool> ConsumeTokenAsync(string hash, DateTimeOffset now) =>
        await db.PasswordResetTokens.Where(x => x.TokenHash == hash && x.UsedAt == null &&
            x.RevokedAt == null && x.ExpiresAt > now).ExecuteUpdateAsync(set => set.SetProperty(x => x.UsedAt, now)) == 1;
    public Task RevokeTokensAsync(Guid id, DateTimeOffset now) =>
        db.PasswordResetTokens.Where(x => (x.UserId == id || x.CreatedBy == id) && x.UsedAt == null && x.RevokedAt == null)
            .ExecuteUpdateAsync(set => set.SetProperty(x => x.RevokedAt, now));
}
