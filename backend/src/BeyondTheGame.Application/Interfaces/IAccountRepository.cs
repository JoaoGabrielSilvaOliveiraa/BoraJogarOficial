namespace BeyondTheGame.Application.Interfaces;

public interface IAccountRepository
{
    Task<Guid> RegisterAsync(RegisterRequest input);
    Task<Guid> AuthenticateAsync(LoginRequest input);
    Task SignInAsync(Guid id, bool remember);
    Task SignOutAsync();
    Task<Profile> ProfileAsync(Guid id);
    Task UpdateAsync(Guid id, ProfileRequest request);
    Task<Actor> LockAsync(Guid id, bool allowBanned = false);
    Task ChangeRoleAsync(Actor target, string role);
    Task BanAsync(Guid id, bool banned, string? reason);
    Task RevokeAsync(Guid id);
    Task ResetAsync(Guid id, string password);
    Task<Guid?> FindTokenAsync(string hash);
    Task<bool> ConsumeTokenAsync(string hash, DateTimeOffset now);
    Task RevokeTokensAsync(Guid id, DateTimeOffset now);
    void AddToken(PasswordResetToken token);
}

public interface IAdminQueries
{
    Task<UserPage> SearchAsync(string query, int page);
    Task<Dashboard> DashboardAsync();
    Task<IEnumerable<LogEntry>> LogsAsync();
}

public interface IUnitOfWork
{
    void Audit(Guid? user, string action, string target);
    Task CommitAsync();
    Task ExecuteAsync(Func<Task> operation);
}
