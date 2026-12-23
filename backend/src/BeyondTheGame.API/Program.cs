using BeyondTheGame.Infrastructure;
using BeyondTheGame.Infrastructure.Persistence;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
var services = builder.Services;
var development = builder.Environment.IsDevelopment();
var connection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Configure ConnectionStrings__DefaultConnection.");
services.AddInfrastructure(connection);
services.AddScoped<AccountService>();
services.AddScoped<AdminService>();
services.AddScoped<CommunityService>();
services.AddScoped<FeedService>();
services.AddScoped<ProgressService>();

var secure = development ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
services.ConfigureApplicationCookie(o =>
{
    o.Cookie.Name = "btg.account";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Lax;
    o.Cookie.SecurePolicy = secure;
    o.ExpireTimeSpan = TimeSpan.FromDays(14);
    o.SlidingExpiration = true;
});
services.AddAntiforgery(o =>
{
    o.Cookie.Name = "btg.csrf";
    o.Cookie.SecurePolicy = secure;
    o.HeaderName = "X-CSRF-TOKEN";
});
services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()))
    .ConfigureApiBehaviorOptions(o => o.InvalidModelStateResponseFactory = _ =>
        new BadRequestObjectResult(new { message = "Confira os campos e o tamanho dos textos." }));
services.AddEndpointsApiExplorer();
services.AddSwaggerGen();
services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    foreach (var policy in new[] { "auth", "art" })
        o.AddPolicy(policy, context => RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "local",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = policy == "auth" ? 30 : 10, Window = TimeSpan.FromMinutes(1) }));
});

var app = builder.Build();
if (args is ["prepare"] or ["grant-owner", _] or ["issue-code", _])
{
    using var scope = app.Services.CreateScope();
    var provider = scope.ServiceProvider;
    if (args[0] == "prepare") await provider.GetRequiredService<DatabaseSetup>().PrepareAsync();
    else if (Guid.TryParse(args[1], out var id))
    {
        var accounts = provider.GetRequiredService<AccountService>();
        if (args[0] == "grant-owner") await accounts.GrantOwnerAsync(id);
        else Console.WriteLine((await accounts.IssueCodeAsync(null, id)).Code);
    }
    else throw new ArgumentException("Expected the account GUID.");
    Console.WriteLine("OK");
    return;
}

if (development)
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<DatabaseSetup>().PrepareAsync();
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.Use(async (ctx, next) =>
{
    ctx.Response.Headers.XContentTypeOptions = "nosniff";
    ctx.Response.Headers["Referrer-Policy"] = "same-origin";
    ctx.Response.Headers["X-Frame-Options"] = "DENY";
    if (ctx.Request.Path.StartsWithSegments("/api"))
    {
        ctx.Response.Headers.CacheControl = "no-cache, no-store";
        ctx.Response.Headers.Pragma = "no-cache";
    }
    try { await next(); }
    catch (RuleException ex)
    {
        ctx.Response.StatusCode = ex.Status;
        await ctx.Response.WriteAsJsonAsync(new { message = ex.Message });
    }
    catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
    {
        ctx.Response.StatusCode = 409;
        await ctx.Response.WriteAsJsonAsync(new { message = "Esse registro já existe." });
    }
    catch (Exception ex) when (!ctx.Response.HasStarted && !ctx.RequestAborted.IsCancellationRequested)
    {
        app.Logger.LogError(ex, "Request failed: {Path}", ctx.Request.Path);
        ctx.Response.StatusCode = 500;
        await ctx.Response.WriteAsJsonAsync(new { message = "Falha no servidor. Tente novamente." });
    }
});
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
await app.RunAsync();

public partial class Program;
