using BeyondTheGame.Application.Services;
using BeyondTheGame.Domain;
using Xunit;

namespace BeyondTheGame.UnitTests;

public class RulesTests
{
    [Theory]
    [InlineData(Roles.Admin, Roles.User, true)]
    [InlineData(Roles.Owner, Roles.Admin, true)]
    [InlineData(Roles.Owner, Roles.User, true)]
    [InlineData(Roles.User, Roles.User, false)]
    [InlineData(Roles.Owner, Roles.Owner, false)]
    [InlineData(Roles.Admin, Roles.Admin, false)]
    [InlineData(Roles.Admin, Roles.Owner, false)]
    public void RoleHierarchy(string actor, string target, bool allowed) =>
        Assert.Equal(allowed, Roles.CanManage(actor, target));

    [Theory]
    [InlineData("✦  GG", 10, true)]
    [InlineData(" ", 40, false)]
    [InlineData("GG", 9, false)]
    [InlineData("GG", 61, false)]
    [InlineData("GG\r\n", 40, false)]
    public void ChatRules(string text, int width, bool valid) =>
        Assert.Equal(valid, PublicationRules.IsValidArt(text, width));

    [Fact]
    public void RejectsOversizeArtAndInvalidPhoto()
    {
        Assert.False(PublicationRules.IsValidArt(new string('x', 2001), 40));
        Assert.False(PublicationRules.IsJpeg("<svg onload='alert()'>"u8));
    }
}
