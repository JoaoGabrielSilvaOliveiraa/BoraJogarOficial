using BeyondTheGame.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace BeyondTheGame.IntegrationTests;

public sealed class SqlFactAttribute : FactAttribute
{
    public SqlFactAttribute()
    {
        if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("BTG_TEST_SQL")))
            Skip = "Set BTG_TEST_SQL to a test server with create/drop database privileges.";
    }
}

public sealed class SqlFixture : WebApplicationFactory<Program>
{
    private readonly string name = $"BtgTests_{Guid.NewGuid():N}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        var sql = new SqlConnectionStringBuilder(Environment.GetEnvironmentVariable("BTG_TEST_SQL"))
        { InitialCatalog = name, AttachDBFilename = "" };
        builder.UseEnvironment("Development");
        builder.UseSetting("ConnectionStrings:DefaultConnection", sql.ConnectionString);
    }

    public async Task WithDbAsync(Func<GameDbContext, Task> run)
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<GameDbContext>();
        Assert.Equal(name, db.Database.GetDbConnection().Database);
        await run(db);
    }

    public override async ValueTask DisposeAsync()
    {
        if (!string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("BTG_TEST_SQL")))
            await WithDbAsync(db => db.Database.EnsureDeletedAsync());
        await base.DisposeAsync();
    }
}
