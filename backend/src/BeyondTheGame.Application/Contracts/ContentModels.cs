namespace BeyondTheGame.Application.Contracts;

public record FounderView(string Slug, string Name, string Nick, string Bio, string? Photo);
public record FounderEdit([Required, MaxLength(800)] string Bio, byte[]? Photo, bool RemovePhoto);
public record TextEdit([Required, MaxLength(1500)] string Value);
public record ModelEdit([Required, MaxLength(60)] string Name, [Required, MaxLength(40)] string Category,
    [MaxLength(120)] string Top, [MaxLength(40)] string Middle, [MaxLength(120)] string Bottom, bool Hidden);
public record NewModel([Required, MaxLength(64)] string Source, [Required, MaxLength(60)] string Name);
public record ArtEdit([Required, MaxLength(60)] string Title, [Required, MaxLength(2000)] string Content, int Width);
public record ArtView(Guid Id, string Title, string Content, int Width, string Username, bool Owner, int Likes, bool Liked);
