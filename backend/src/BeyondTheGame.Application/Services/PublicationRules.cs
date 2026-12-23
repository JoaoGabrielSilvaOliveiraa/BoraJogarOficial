namespace BeyondTheGame.Application.Services;

public static class PublicationRules
{
    public const int MaxPhotoSize = 2 * 1024 * 1024;

    public static bool IsJpeg(ReadOnlySpan<byte> data) =>
        data.Length is >= 8 and <= MaxPhotoSize &&
        data.StartsWith((ReadOnlySpan<byte>)[0xff, 0xd8, 0xff]) &&
        data.EndsWith((ReadOnlySpan<byte>)[0xff, 0xd9]);

    public static bool IsValidArt(string content, int width) =>
        width is >= 10 and <= 60 && !string.IsNullOrWhiteSpace(content) &&
        !content.Any(char.IsControl) && content.Length <= 2000;
}
