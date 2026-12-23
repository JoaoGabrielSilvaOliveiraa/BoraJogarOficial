using System.ComponentModel.DataAnnotations;

namespace BeyondTheGame.Domain.Entities;

public sealed class Comment
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid UserId { get; init; }
    public Guid ArtId { get; init; }
    [MaxLength(560)] public required string Text { get; init; }
    public DateTimeOffset CreatedAt { get; init; }
}

public sealed class Report
{
    public Guid ArtId { get; init; }
    public Guid UserId { get; init; }
    [MaxLength(16)] public required string Reason { get; init; }
    public DateTimeOffset CreatedAt { get; init; }
}

public sealed class Discovery
{
    public Guid UserId { get; init; }
    [MaxLength(32)] public required string Secret { get; init; }
    public DateTimeOffset FoundAt { get; init; }
}

public sealed class Challenge
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid UserId { get; init; }
    [MaxLength(12)] public required string Mode { get; init; }
    public long Seed { get; init; }
    public DateTimeOffset StartedAt { get; init; }
    public bool Used { get; set; }
}

public sealed class HighScore
{
    public Guid UserId { get; init; }
    [MaxLength(12)] public required string Mode { get; init; }
    public int Value { get; set; }
    public string Details { get; set; } = "{}";
    public DateTimeOffset CreatedAt { get; set; }
}
