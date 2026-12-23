using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.RateLimiting;

namespace BeyondTheGame.API.Controllers;

public sealed class AccountController(AccountService accounts, IAntiforgery csrf) : GameController
{
    [HttpGet("session")]
    public async Task<IActionResult> Session()
    {
        var current = Current;
        return Ok(new
        {
            user = current is null ? null : await accounts.ProfileAsync(current.Id),
            role = current?.Role,
            loginEnabled = true,
            token = csrf.GetAndStoreTokens(HttpContext).RequestToken
        });
    }

    [HttpPost("auth/register"), EnableRateLimiting("auth")]
    public Task Register(RegisterRequest input) => accounts.RegisterAsync(input);

    [HttpPost("auth/login"), EnableRateLimiting("auth")]
    public Task Login(LoginRequest input) => accounts.LoginAsync(input);

    [HttpPost("auth/reset"), EnableRateLimiting("auth")]
    public Task Reset(ResetRequest input) => accounts.ResetAsync(input);

    [Authorize, HttpPost("auth/logout")]
    public Task Logout() => accounts.LogoutAsync();

    [Authorize, HttpPut("me")]
    public Task Save(ProfileRequest input) => accounts.UpdateAsync(Player.Id, input);
}
