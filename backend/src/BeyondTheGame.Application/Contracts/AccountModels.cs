namespace BeyondTheGame.Application.Contracts;

public record RegisterRequest(
    [Required, RegularExpression(@"[a-zA-Z0-9_-]{3,24}")] string Username,
    [Required, EmailAddress, MaxLength(254)] string Email,
    [Required, StringLength(128, MinimumLength = 10)] string Password,
    [Required, MaxLength(128)] string ConfirmPassword, bool AcceptTerms);

public record LoginRequest([Required, MaxLength(254)] string Login, [Required, MaxLength(128)] string Password, bool Remember);
public record ResetRequest([Required, MaxLength(100)] string Code,
    [Required, StringLength(128, MinimumLength = 10)] string Password, [Required, MaxLength(128)] string ConfirmPassword);
public record ProfileRequest([MaxLength(300)] string Bio, [MaxLength(40)] string RiotId);
public record BanRequest(bool Banned, [MaxLength(250)] string? Reason);
public record RoleRequest([Required] string Role);
public record Profile(Guid Id, string Username, string Bio, string RiotId, string Email);
public record RecoveryCode(string Code, DateTimeOffset ExpiresAt);
public record UserRow(Guid Id, string Username, string Email, string Role, bool Banned,
    string? BanReason, DateTimeOffset CreatedAt, DateTimeOffset? LastLogin);
public record UserPage(IEnumerable<UserRow> Items, int Total, int Page, int Size);
public record Dashboard(int Users, int Banned, int Arts, int Templates, int Favorites);
public record LogEntry(long Id, string Username, DateTimeOffset CreatedAt, string Action, string Target);
