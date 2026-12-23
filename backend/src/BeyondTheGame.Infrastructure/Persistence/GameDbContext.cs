using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace BeyondTheGame.Infrastructure.Persistence;

public sealed partial class GameDbContext(DbContextOptions<GameDbContext> options)
    : IdentityDbContext<Player, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<Founder> Founders => Set<Founder>();
    public DbSet<PageText> Texts => Set<PageText>();
    public DbSet<MessageTemplate> Templates => Set<MessageTemplate>();
    public DbSet<Favorite> Favorites => Set<Favorite>();
    public DbSet<CommunityArt> Arts => Set<CommunityArt>();
    public DbSet<Like> Likes => Set<Like>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        base.OnModelCreating(model);
        ConfigureActivity(model);
        model.Entity<Player>().ToTable("Users", "Identity").HasIndex(x => x.NormalizedEmail).IsUnique();
        model.Entity<IdentityRole<Guid>>().ToTable("Roles", "Identity");
        model.Entity<IdentityUserRole<Guid>>().ToTable("UserRoles", "Identity").HasIndex(r => r.UserId).IsUnique();
        model.Entity<IdentityRoleClaim<Guid>>().ToTable("RoleClaims", "Identity");
        model.Entity<IdentityUserClaim<Guid>>().ToTable("UserClaims", "Identity");
        model.Entity<IdentityUserLogin<Guid>>().ToTable("UserLogins", "Identity");
        model.Entity<IdentityUserToken<Guid>>().ToTable("UserTokens", "Identity");
        var tokens = model.Entity<PasswordResetToken>().ToTable("PasswordResetTokens", "Identity");
        tokens.Property(t => t.TokenHash).HasMaxLength(64).IsUnicode(false);
        tokens.HasIndex(t => t.TokenHash).IsUnique();
        tokens.HasOne<Player>().WithMany().HasForeignKey(t => t.UserId);
        tokens.HasOne<Player>().WithMany().HasForeignKey(t => t.CreatedBy).OnDelete(DeleteBehavior.NoAction);
        model.Entity<Founder>().HasKey(f => f.Slug);
        model.Entity<PageText>().HasKey(t => t.Key);
        model.Entity<MessageTemplate>().Property(m => m.Id).HasMaxLength(64);
        var favorites = model.Entity<Favorite>();
        favorites.HasKey(f => new { f.UserId, f.TemplateId });
        favorites.HasOne<Player>().WithMany().HasForeignKey(f => f.UserId);
        favorites.HasOne<MessageTemplate>().WithMany().HasForeignKey(f => f.TemplateId);
        model.Entity<CommunityArt>().HasOne<Player>().WithMany().HasForeignKey(a => a.AuthorId);
        model.Entity<Like>().HasKey(l => new { l.UserId, l.ArtId });
        model.Entity<Like>().HasOne<Player>().WithMany().HasForeignKey(l => l.UserId).OnDelete(DeleteBehavior.NoAction);
        model.Entity<Like>().HasOne<CommunityArt>().WithMany(a => a.Likes).HasForeignKey(l => l.ArtId);
        model.Entity<AuditLog>().HasOne<Player>().WithMany().HasForeignKey(l => l.UserId).OnDelete(DeleteBehavior.NoAction);
    }
}
