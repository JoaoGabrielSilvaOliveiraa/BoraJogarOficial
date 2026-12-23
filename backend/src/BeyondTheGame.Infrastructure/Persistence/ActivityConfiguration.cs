namespace BeyondTheGame.Infrastructure.Persistence;

public sealed partial class GameDbContext
{
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<Discovery> Discoveries => Set<Discovery>();
    public DbSet<Challenge> Challenges => Set<Challenge>();
    public DbSet<HighScore> HighScores => Set<HighScore>();

    private static void ConfigureActivity(ModelBuilder model)
    {
        var posts = model.Entity<CommunityArt>();
        posts.Property(p => p.Kind).HasMaxLength(12).HasDefaultValue("ascii");
        posts.Property(p => p.Game).HasMaxLength(16);
        posts.HasIndex(p => new { p.Kind, p.Hidden, p.CreatedAt });
        posts.HasIndex(p => new { p.AuthorId, p.CreatedAt });
        posts.HasMany(p => p.Comments).WithOne().HasForeignKey(c => c.ArtId);
        posts.HasMany(p => p.Reports).WithOne().HasForeignKey(r => r.ArtId);
        model.Entity<Comment>().HasOne<Player>().WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.NoAction);
        model.Entity<Comment>().HasIndex(c => new { c.UserId, c.CreatedAt });
        model.Entity<Report>().HasKey(x => new { x.ArtId, x.UserId });
        model.Entity<Report>().HasOne<Player>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
        model.Entity<Discovery>().HasKey(x => new { x.UserId, x.Secret });
        model.Entity<Discovery>().HasOne<Player>().WithMany().HasForeignKey(x => x.UserId);
        model.Entity<Challenge>().HasOne<Player>().WithMany().HasForeignKey(x => x.UserId);
        model.Entity<Challenge>().HasIndex(x => new { x.UserId, x.StartedAt });
        model.Entity<HighScore>().HasKey(x => new { x.UserId, x.Mode });
        model.Entity<HighScore>().HasOne<Player>().WithMany().HasForeignKey(x => x.UserId);
        model.Entity<HighScore>().HasIndex(x => new { x.Mode, x.Value });
    }
}
