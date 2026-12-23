namespace BeyondTheGame.Domain.Entities;

public sealed class Founder
{
    public required string Slug { get; init; }
    public required string Name { get; init; }
    public required string Nick { get; init; }
    public required string Bio { get; set; }
    public byte[]? Photo { get; set; }
}

public sealed class PageText
{
    public required string Key { get; init; }
    public required string Value { get; set; }
}
