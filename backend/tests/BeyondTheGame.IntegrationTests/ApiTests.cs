using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using BeyondTheGame.Application.Services;
using BeyondTheGame.Domain;
using BeyondTheGame.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace BeyondTheGame.IntegrationTests;

public partial class ApiTests : IAsyncLifetime
{
    // Each test has its own SQL database, cookies and rate limiter.
    private readonly SqlFixture server = new();
    public Task InitializeAsync() => Task.CompletedTask;
    public Task DisposeAsync() => server.DisposeAsync().AsTask();

    [SqlFact]
    public async Task AuthenticationRateLimitIsEnforced()
    {
        using var guest = server.CreateClient();
        await Session(guest);
        for (int i = 0; i < 30; i++)
        {
            var invalid = await guest.PostAsJsonAsync("/api/auth/login", new { });
            Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
        }
        var throttled = await guest.PostAsJsonAsync("/api/auth/login", new { });
        Assert.Equal(HttpStatusCode.TooManyRequests, throttled.StatusCode);
    }

    private const string Password = "TestOnlyPass004";
    private const string NewPassword = "NewTestOnlyPass005";

    private static async Task<JsonElement> Session(HttpClient client)
    {
        var session = await client.GetFromJsonAsync<JsonElement>("/api/session");
        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", session.GetProperty("token").GetString());
        return session;
    }

    private async Task<(HttpClient Client, Guid Id)> Register(string username, bool owner = false)
    {
        var client = server.CreateClient();
        await Session(client);
        var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            username,
            email = username + "@example.org",
            password = Password,
            confirmPassword = Password,
            acceptTerms = true,
            role = Roles.Owner
        });
        response.EnsureSuccessStatusCode();
        var session = await Session(client);
        Assert.Equal(Roles.User, session.GetProperty("role").GetString());
        var id = session.GetProperty("user").GetProperty("id").GetGuid();
        if (owner)
        {
            using var scope = server.Services.CreateScope();
            await scope.ServiceProvider.GetRequiredService<AccountService>().GrantOwnerAsync(id);
            await Login(client, username);
            Assert.Equal(Roles.Owner, (await Session(client)).GetProperty("role").GetString());
        }
        return (client, id);
    }

    private static async Task Login(HttpClient client, string login, string password = Password)
    {
        await Session(client);
        (await client.PostAsJsonAsync("/api/auth/login", new { login, password, remember = true })).EnsureSuccessStatusCode();
        await Session(client);
    }

    [SqlFact]
    public async Task SeedsAreIdempotentAndWritesRequireCsrf()
    {
        var client = server.CreateClient();
        using var scope = server.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<DatabaseSetup>().PrepareAsync();
        Assert.Equal(3, (await client.GetFromJsonAsync<JsonElement>("/api/founders")).GetArrayLength());
        Assert.Equal(72, (await client.GetFromJsonAsync<JsonElement>("/api/templates")).GetArrayLength());
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync("/api/auth/login", new { login = "a", password = "b" })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/admin/users")).StatusCode);
        (await client.GetAsync("/swagger/v1/swagger.json")).EnsureSuccessStatusCode();
    }

    [SqlFact]
    public async Task NoDuplicateEmailAndNoPlaintext()
    {
        var (client, id) = await Register("Dio");
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/admin/dashboard")).StatusCode);
        (await client.PutAsJsonAsync("/api/me", new { bio = "Teste", riotId = "Dio#12" })).EnsureSuccessStatusCode();
        Assert.Equal("Teste", (await Session(client)).GetProperty("user").GetProperty("bio").GetString());
        (await client.PostAsync("/api/auth/logout", null)).EnsureSuccessStatusCode();
        await Session(client);
        var duplicate = new { username = "Dio2", email = "DIO@example.org", password = Password, confirmPassword = Password, acceptTerms = true };
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsJsonAsync("/api/auth/register", duplicate)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync("/api/auth/register", duplicate with { acceptTerms = false })).StatusCode);
        await Login(client, "DIO@example.org");
        await server.WithDbAsync(async db =>
        {
            var user = await db.Users.SingleAsync(x => x.Id == id);
            Assert.NotEqual(Password, user.PasswordHash);
            Assert.False(user.EmailConfirmed);
            Assert.NotNull(user.LastLogin);
        });
    }

    [SqlFact]
    public async Task ModerationRespectsHierarchyAndRevokesCookies()
    {
        var (root, rootId) = await Register("RootOne", true);
        var (mod, mid) = await Register("Moderator");
        var (member, uid) = await Register("Gamer");
        var path = $"/api/admin/users/{uid}";
        (await root.PutAsJsonAsync($"/api/admin/users/{mid}/role", new { role = Roles.Admin })).EnsureSuccessStatusCode();
        await Login(mod, "moderator");
        Assert.Equal(HttpStatusCode.Forbidden, (await mod.PutAsJsonAsync(path + "/role", new { role = Roles.Admin })).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await mod.PostAsync($"/api/admin/users/{rootId}/recovery", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await mod.PutAsJsonAsync("/api/admin/texts/INVITE", new { value = "https://discord.gg/wrong" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await root.PutAsJsonAsync("/api/admin/texts/invite", new { value = "https://example.org" })).StatusCode);
        (await mod.PutAsJsonAsync(path + "/ban", new { banned = true, reason = "Spam" })).EnsureSuccessStatusCode();
        Assert.Equal(JsonValueKind.Null, (await Session(member)).GetProperty("user").ValueKind);
        Assert.Equal(HttpStatusCode.Unauthorized, (await member.PostAsJsonAsync("/api/auth/login", new { login = "Gamer", password = Password })).StatusCode);
        (await mod.PutAsJsonAsync(path + "/ban", new { banned = false })).EnsureSuccessStatusCode();
        await Login(member, "Gamer");
        var users = await mod.GetFromJsonAsync<JsonElement>("/api/admin/users?q=Gamer");
        Assert.Equal(1, users.GetProperty("total").GetInt32());
        (await root.GetAsync("/api/admin/dashboard")).EnsureSuccessStatusCode();
        (await root.GetAsync("/api/admin/logs")).EnsureSuccessStatusCode();
        (await root.PutAsJsonAsync($"/api/admin/users/{mid}/role", new { role = Roles.User })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Unauthorized, (await mod.GetAsync("/api/admin/users")).StatusCode);
    }

    [SqlFact]
    public async Task OnlyOneRedemptionCanWinAndExpiredCodesFail()
    {
        var (owner, _) = await Register("RootTwo", true);
        var (member, id) = await Register("Recover");
        async Task<string> Issue()
        {
            var response = await owner.PostAsync($"/api/admin/users/{id}/recovery", null);
            response.EnsureSuccessStatusCode();
            return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("code").GetString()!;
        }
        var guest = server.CreateClient();
        await Session(guest);
        Task<HttpResponseMessage> Reset(string code) => guest.PostAsJsonAsync("/api/auth/reset",
            new { code, password = NewPassword, confirmPassword = NewPassword });
        var expired = await Issue();
        await server.WithDbAsync(async db =>
        {
            var token = await db.PasswordResetTokens.SingleAsync(t => t.UserId == id);
            Assert.NotEqual(expired, token.TokenHash);
            await db.PasswordResetTokens.Where(t => t.UserId == id).ExecuteUpdateAsync(s => s.SetProperty(t => t.ExpiresAt, DateTimeOffset.UtcNow.AddMinutes(-1)));
        });
        Assert.Equal(HttpStatusCode.BadRequest, (await Reset(expired)).StatusCode);
        var revoked = await Issue();
        var current = await Issue();
        Assert.Equal(HttpStatusCode.BadRequest, (await Reset(revoked)).StatusCode);
        var results = await Task.WhenAll(Reset(current), Reset(current));
        Assert.Single(results, x => x.IsSuccessStatusCode);
        Assert.Single(results, x => x.StatusCode == HttpStatusCode.BadRequest);
        Assert.Equal(JsonValueKind.Null, (await Session(member)).GetProperty("user").ValueKind);
        await Login(member, "Recover", NewPassword);
    }

    [SqlFact]
    public async Task ArtAndFavoriteAreLinkedToTheAccount()
    {
        var (author, _) = await Register("Author");
        var (reader, _) = await Register("Reader");
        (await author.PutAsync("/api/favorites/truck", null)).EnsureSuccessStatusCode();
        Assert.Contains("truck", (await author.GetFromJsonAsync<string[]>("/api/favorites"))!);
        (await author.PostAsJsonAsync("/api/arts", new { title = "GG", content = "✦ GG", width = 30 })).EnsureSuccessStatusCode();
        var art = (await reader.GetFromJsonAsync<JsonElement>("/api/arts"))[0].GetProperty("id").GetGuid();
        (await reader.PutAsync($"/api/arts/{art}/like", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.DeleteAsync($"/api/arts/{art}")).StatusCode);
        (await author.DeleteAsync($"/api/arts/{art}")).EnsureSuccessStatusCode();
    }

    [SqlFact]
    public async Task LockoutSurvivesCorrectPasswordUntilResetOrTimeout()
    {
        var (client, id) = await Register("LockTest");
        (await client.PostAsync("/api/auth/logout", null)).EnsureSuccessStatusCode();
        await Session(client);
        for (int i = 0; i < 5; ++i)
        {
            var failed = await client.PostAsJsonAsync("/api/auth/login", new { login = "LockTest", password = "wrong" });
            Assert.Equal(HttpStatusCode.Unauthorized, failed.StatusCode);
        }
        var locked = await client.PostAsJsonAsync("/api/auth/login", new { login = "LockTest", password = Password });
        Assert.Equal(HttpStatusCode.Unauthorized, locked.StatusCode);
        await server.WithDbAsync(async db =>
        {
            var state = await db.Users.SingleAsync(u => u.Id == id);
            Assert.True(state.LockoutEnd > DateTimeOffset.UtcNow.AddMinutes(14));
        });
    }

    [SqlFact]
    public async Task AdminPublishingIsPersistedAndHiddenCopiesArePrivate()
    {
        var (root, _) = await Register("RootThree", true);
        var guest = server.CreateClient();
        const string text = "A primeira partida no Valorant";
        (await root.PutAsJsonAsync("/api/admin/texts/home", new { value = text })).EnsureSuccessStatusCode();
        var copy = await root.PostAsJsonAsync("/api/admin/templates", new { source = "truck", name = "Copy" });
        copy.EnsureSuccessStatusCode();
        var id = (await copy.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetString();
        Assert.DoesNotContain(id!, await guest.GetStringAsync("/api/templates"));
        var edit = new { name = "Novo modelo", category = "Teste", top = "GG", middle = "", bottom = "", hidden = false };
        (await root.PutAsJsonAsync($"/api/admin/templates/{id}", edit)).EnsureSuccessStatusCode();
        Assert.Contains(id!, await guest.GetStringAsync("/api/templates"));
        (await root.PutAsJsonAsync($"/api/admin/templates/{id}", edit with { hidden = true })).EnsureSuccessStatusCode();
        using var scope = server.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<DatabaseSetup>().PrepareAsync();
        var texts = await guest.GetFromJsonAsync<Dictionary<string, string>>("/api/texts");
        Assert.Equal(text, texts!["home"]);
        Assert.DoesNotContain(id!, await guest.GetStringAsync("/api/templates"));
    }
}
