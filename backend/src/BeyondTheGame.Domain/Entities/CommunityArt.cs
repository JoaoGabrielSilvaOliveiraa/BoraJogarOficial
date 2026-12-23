namespace BeyondTheGame.Domain.Entities;

public sealed class CommunityArt
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid AuthorId { get; init; }
    public required string Title { get; init; }
    public required string Content { get; init; }
    public int Width { get; init; }
    public string Kind { get; init; } = "ascii";
    public string? Game { get; init; }
    public string? Thumbnail { get; set; }
    public bool Hidden { get; set; }
    public List<Comment> Comments { get; init; } = [];
    public List<Report> Reports { get; init; } = [];
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public List<Like> Likes { get; init; } = [];
}

public sealed class Like
{
    public Guid UserId { get; init; }
    public Guid ArtId { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}

public sealed class AuditLog
{
    public long Id { get; init; }
    public Guid? UserId { get; init; }
    public required string Action { get; init; }
    public required string Target { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}
