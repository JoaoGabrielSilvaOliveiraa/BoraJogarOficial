using BeyondTheGame.Application.Services;
using BeyondTheGame.Domain;
using Xunit;

namespace BeyondTheGame.UnitTests;

public class ToolTests
{
    [Fact]
    public void SensitivityRoundTripPreservesTravel()
    {
        var result = GameTools.ConvertSensitivity(.022, .07, 1.5, 800, 1600);
        var reverse = GameTools.ConvertSensitivity(.07, .022, result.Output, 1600, 800);
        Assert.Equal(1.5, reverse.Output, 10);
        Assert.Equal(result.Centimeters, reverse.Centimeters, 10);
        Assert.Equal(1200, result.SourceEdpi);
    }
    [Fact]
    public void ViewAndZoomUseTheScreenRatio()
    {
        var angles = GameTools.View(16d / 9, 90, 4d / 3);
        Assert.Equal(106.26, angles.Horizontal, 2);
        Assert.Equal(90, angles.Standard, 8);
        var zoom = GameTools.Scale(103, 2, true, 0);
        Assert.Equal(.5, zoom.Multiplier, 9);
        Assert.Equal(1, GameTools.Scale(103, 2, true, 360).Multiplier);
        Assert.Throws<RuleException>(() => GameTools.View(0, 90, 0));
    }
    [Fact]
    public void AllNicknameStylesAreAvailableWithoutSendingPersonalData()
    {
        Assert.Equal(16, GameTools.Alphabets.Count);
        Assert.Equal("ℍ", GameTools.Alphabets[4]["H"]);
        Assert.Equal("ɐ", GameTools.Alphabets[15]["a"]);
    }
}
