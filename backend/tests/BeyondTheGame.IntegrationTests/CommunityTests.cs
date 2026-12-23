using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using BeyondTheGame.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace BeyondTheGame.IntegrationTests;

public partial class ApiTests
{
    private static async Task<JsonElement> PostJson(HttpClient client, string path, object payload)
    {
        var response = await client.PostAsJsonAsync(path, payload);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    [SqlFact]
    public async Task CommunityModerationAndHighlightsUseTheSamePosts()
    {
        var (author, id) = await Register("Author");
        var (reader, _) = await Register("Reader");
        var (other, _) = await Register("Reviewer");
        var (owner, _) = await Register("Manager", true);
        var clip = new { tipo = "clipe", titulo = "Round final", conteudo = "https://youtu.be/dQw4w9WgXcQ" };
        var post = (await PostJson(author, "/api/posts", clip)).GetProperty("post");
        Assert.Equal("youtube:dQw4w9WgXcQ", post.GetProperty("conteudo").GetString());
        var url = "/api/posts/" + post.GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Conflict, (await author.PostAsJsonAsync("/api/posts", clip)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.DeleteAsync(url)).StatusCode);
        Assert.Equal(1, (await PostJson(reader, url + "/curtir", new { })).GetProperty("curtidas").GetInt32());
        var featured = await other.GetFromJsonAsync<JsonElement>("/api/destaques");
        Assert.Equal(1, featured.GetProperty("destaques").GetArrayLength());
        var comment = (await PostJson(reader, url + "/comentarios", new { texto = "Ótima rodada!" })).GetProperty("comentario");
        var commentPath = "/api/comentarios/" + comment.GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Forbidden, (await other.DeleteAsync(commentPath)).StatusCode);
        var profile = (await other.GetFromJsonAsync<JsonElement>("/api/usuarios/" + id)).GetProperty("perfil");
        Assert.Equal(12, profile.GetProperty("todosSelos").GetInt32());
        Assert.False(profile.TryGetProperty("email", out _));
        Assert.Equal(1, profile.GetProperty("posts")[0].GetProperty("comentarios").GetInt32());
        (await author.DeleteAsync(commentPath)).EnsureSuccessStatusCode();
        foreach (var user in new[] { reader, other, owner })
            (await user.PostAsJsonAsync(url + "/denunciar", new { motivo = "spam" })).EnsureSuccessStatusCode();
        async Task<int> Count() => (await reader.GetFromJsonAsync<JsonElement>("/api/posts?tipo=clipe")).GetProperty("posts").GetArrayLength();
        Assert.Equal(0, await Count());
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.GetAsync("/api/mod/denuncias")).StatusCode);
        Assert.Equal(3, (await owner.GetFromJsonAsync<JsonElement>("/api/mod/denuncias")).GetProperty("posts")[0].GetProperty("denuncias").GetInt32());
        (await owner.PostAsync("/api/mod/posts/" + post.GetProperty("id").GetGuid() + "/liberar", null)).EnsureSuccessStatusCode();
        Assert.Equal(1, await Count());
        (await author.DeleteAsync(url)).EnsureSuccessStatusCode();
        Assert.Equal(0, await Count());
    }

    [SqlFact]
    public async Task DiscoveriesArePersonalAndAccountRemovalRequiresThePassword()
    {
        var (user, id) = await Register("Secret");
        var (other, _) = await Register("Guest");
        var discovery = new { secret = "ace" };
        Assert.True((await PostJson(user, "/api/achievements", discovery)).GetProperty("earned").GetBoolean());
        Assert.False((await PostJson(user, "/api/achievements", discovery)).GetProperty("earned").GetBoolean());
        var roller = new { secret = "roadroller" };
        Assert.Equal(HttpStatusCode.Conflict, (await user.PostAsJsonAsync("/api/achievements", roller)).StatusCode);
        var stop = await PostJson(user, "/api/achievements", new { secret = "zawarudo" });
        Assert.Equal(26, stop.GetProperty("total").GetInt32());
        Assert.True((await PostJson(user, "/api/achievements", roller)).GetProperty("earned").GetBoolean());
        Assert.False((await PostJson(user, "/api/achievements", roller)).GetProperty("earned").GetBoolean());
        var saved = (await user.GetFromJsonAsync<JsonElement>("/api/achievements")).GetProperty("found");
        Assert.Contains(saved.EnumerateArray(), x => x.GetString() == "ace");
        Assert.Contains(saved.EnumerateArray(), x => x.GetString() == "zawarudo");
        Assert.Single(saved.EnumerateArray(), x => x.GetString() == "roadroller");
        Assert.Empty((await other.GetFromJsonAsync<JsonElement>("/api/achievements")).GetProperty("found").EnumerateArray());
        var post = (await PostJson(user, "/api/posts", new { tipo = "ascii", jogo = "lol", titulo = "League", conteudo = new string('X', 25) })).GetProperty("post");
        await PostJson(other, "/api/posts/" + post.GetProperty("id").GetGuid() + "/comentarios", new { texto = "GG!" });
        var exported = await user.GetStringAsync("/api/conta/dados");
        Assert.Contains("ace", exported);
        Assert.DoesNotContain("passwordHash", exported, StringComparison.OrdinalIgnoreCase);
        Task<HttpResponseMessage> Delete(string password) => user.SendAsync(new HttpRequestMessage(HttpMethod.Delete, "/api/conta")
        {
            Content = JsonContent.Create(new { password, confirmation = "APAGAR" })
        });
        Assert.Equal(HttpStatusCode.BadRequest, (await Delete(NewPassword)).StatusCode);
        (await Delete(Password)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync("/api/usuarios/" + id)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await user.GetAsync("/api/achievements")).StatusCode);
    }

    [SqlFact]
    public async Task ScoresAreCheckedOnceAndCanBeModerated()
    {
        var (user, id) = await Register("Player");
        var (staff, _) = await Register("Owner", true);
        var start = await PostJson(user, "/api/testes/mira/iniciar", new { });
        var match = start.GetProperty("partida").GetGuid();
        Assert.Equal(30, start.GetProperty("alvos").GetArrayLength());
        using var scope = server.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<GameDbContext>();
        await db.Challenges.Where(x => x.Id == match).ExecuteUpdateAsync(x => x.SetProperty(r => r.StartedAt, DateTimeOffset.UtcNow.AddSeconds(-45)));
        var path = "/api/testes/" + match + "/enviar";
        var data = new { tempos = Enumerable.Repeat(200, 30).ToArray(), cliques = 30 };
        Assert.Equal(500, (await PostJson(user, path, data)).GetProperty("valor").GetInt32());
        Assert.Equal(HttpStatusCode.Gone, (await user.PostAsJsonAsync(path, data)).StatusCode);
        var ranks = await user.GetFromJsonAsync<JsonElement>("/api/testes/mira/ranking");
        Assert.Equal(1, ranks.GetProperty("meu").GetProperty("posicao").GetInt32());
        (await staff.PostAsJsonAsync("/api/mod/recordes/" + id + "/apagar", new { modo = "mira" })).EnsureSuccessStatusCode();
        var next = await PostJson(user, "/api/testes/reflexo/iniciar", new { });
        Assert.Equal(5, next.GetProperty("esperas").GetArrayLength());
        var invalid = await user.PostAsJsonAsync("/api/testes/" + next.GetProperty("partida").GetGuid() + "/enviar", new { tempos = new[] { 1, 1, 1, 1, 1 } });
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
    }
}
