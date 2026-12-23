namespace BeyondTheGame.API.Controllers;

public sealed class ToolsController : GameController
{
    [HttpGet("tools/sensitivity")]
    public Sensitivity Sensitivity(double source, double target, double value, double dpi, double nextDpi)
        => GameTools.ConvertSensitivity(source, target, value, dpi, nextDpi);

    [HttpGet("tools/fov")]
    public ViewAngles Fov(double aspect, double degrees, double reference) => GameTools.View(aspect, degrees, reference);

    [HttpGet("tools/zoom")]
    public Zoom Zoom(double horizontal, double amount, bool byFactor, double method)
        => GameTools.Scale(horizontal, amount, byFactor, method);

    [HttpGet("tools/alphabets")]
    public IActionResult Alphabets() => Ok(GameTools.Alphabets);

    [HttpPost("tools/cs2")]
    public IActionResult Share(CsSettings settings) => Ok(new { codigo = GameCodes.Encode(settings) });

    [HttpPost("tools/valorant")]
    public IActionResult Share(ValorantSettings settings) => Ok(new { codigo = GameCodes.Encode(settings) });
}
