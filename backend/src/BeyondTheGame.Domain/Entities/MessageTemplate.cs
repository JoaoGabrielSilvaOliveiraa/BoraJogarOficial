namespace BeyondTheGame.Domain.Entities;

public sealed class MessageTemplate
{
    public required string Id { get; init; }
    public required string Game { get; init; }
    public required string Type { get; init; }
    public required string Category { get; set; }
    public required string Name { get; set; }
    public string? Art { get; init; }
    public string Top { get; set; } = "";
    public string Middle { get; set; } = "";
    public string Bottom { get; set; } = "";
    public int? Progress { get; init; }
    public int Position { get; set; }
    public bool Hidden { get; set; }
}

public sealed class Favorite
{
    public Guid UserId { get; init; }
    public required string TemplateId { get; init; }
}
