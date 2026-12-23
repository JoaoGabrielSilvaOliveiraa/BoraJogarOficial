namespace BeyondTheGame.Infrastructure.Identity;

public sealed class Player : IdentityUser<Guid>
{
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLogin { get; set; }
    public DateTimeOffset TermsAcceptedAt { get; init; }
    public string TermsVersion { get; init; } = "2.0";
    public bool Banned { get; set; }
    public string? BanReason { get; set; }
    public string Bio { get; set; } = "";
    public string RiotId { get; set; } = "";
}
