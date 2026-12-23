namespace BeyondTheGame.API.Controllers;

[ApiController]
[Route("api")]
public abstract class GameController : ControllerBase
{
    protected Actor? Current => User.Identity?.IsAuthenticated == true
        ? new Actor(Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), User.FindFirstValue(ClaimTypes.Role)!)
        : null;
    protected Actor Player => Current ?? throw RuleException.Forbidden();
}
