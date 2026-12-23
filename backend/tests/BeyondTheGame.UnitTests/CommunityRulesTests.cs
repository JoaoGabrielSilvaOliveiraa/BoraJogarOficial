using BeyondTheGame.Application.Services;
using BeyondTheGame.Domain;
using Xunit;

namespace BeyondTheGame.UnitTests;

public class CommunityRulesTests
{
    [Theory]
    [InlineData("https://youtube.com/shorts/dQw4w9WgXcQ?t=12", "youtube:dQw4w9WgXcQ")]
    [InlineData("https://clips.twitch.tv/ExampleClip", "twitch:ExampleClip")]
    [InlineData("https://twitch.tv/videos/1234567", "twitchvod:1234567")]
    [InlineData("https://medal.tv/games/valorant/clips/ABcd/Example", "medal:ABcd/Example")]
    [InlineData("https://discord.com/channels/1044113933700710490/123456/987654", "discord:123456/987654")]
    public void AcceptsSupportedClips(string url, string key) => Assert.Equal(key, ClipLinks.Parse(url));

    [Theory]
    [InlineData("https://discord.com/channels/12345/12345/12345")]
    [InlineData("https://youtu.be.example.org/dQw4w9WgXcQ")]
    [InlineData("file:///local.mp4")]
    public void RejectsUnsupportedClips(string url) => Assert.Throws<RuleException>(() => ClipLinks.Parse(url));

    [Fact]
    public void RejectsInvalidAsciiAndDisguisedAbuse()
    {
        Assert.Throws<RuleException>(() => FeedRules.Create(Guid.NewGuid(), new("ascii", "Title", "too short", "lol"), DateTimeOffset.UtcNow));
        Assert.Throws<RuleException>(() => FeedRules.SingleLine("s3 m4t4", 1, 280));
    }
}
