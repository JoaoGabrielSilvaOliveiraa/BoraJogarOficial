namespace BeyondTheGame.API.Controllers;

public sealed class SoundsController(IWebHostEnvironment environment) : GameController
{
    // Only known IDs and supported media types are exposed. No user-supplied paths.
    [HttpGet("sounds")]
    public IActionResult List()
    {
        var folder = Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "assets", "audio");
        if (environment.IsDevelopment() && !Directory.Exists(folder))
            folder = Path.GetFullPath(Path.Combine(environment.ContentRootPath, "../../../frontend/public/assets/audio"));
        var sounds = new Dictionary<string, string>();
        foreach (var id in ProgressService.Secrets)
        {
            foreach (var extension in new[] { ".mp3", ".ogg", ".wav" })
            {
                if (!System.IO.File.Exists(Path.Combine(folder, id + extension))) continue;
                sounds[id] = "/assets/audio/" + id + extension;
                break;
            }
        }
        return Ok(sounds);
    }
}
