using System.Text.Json;

namespace BeyondTheGame.Infrastructure.Persistence;

public sealed class DatabaseSetup(GameDbContext db, RoleManager<IdentityRole<Guid>> roles)
{
    private static T Read<T>(string name)
    {
        using var file = typeof(DatabaseSetup).Assembly.GetManifestResourceStream(name + ".json")!;
        return JsonSerializer.Deserialize<T>(file, JsonSerializerOptions.Web)!;
    }

    public async Task PrepareAsync()
    {
        await db.Database.MigrateAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        await db.Database.ExecuteSqlRawAsync("""
            DECLARE @lock int;
            EXEC @lock = sys.sp_getapplock @Resource = 'BeyondTheGame.Seed', @LockMode = 'Exclusive', @LockOwner = 'Transaction';
            IF @lock < 0 THROW 50001, 'Cannot acquire seed lock', 1;
            """);
        foreach (var role in new[] { Roles.User, Roles.Admin, Roles.Owner })
        {
            if (!await roles.RoleExistsAsync(role) && !(await roles.CreateAsync(new IdentityRole<Guid>(role))).Succeeded)
                throw new InvalidOperationException("Cannot create role " + role);
        }
        var ids = await db.Templates.Select(m => m.Id).ToListAsync();
        int position = 0;
        foreach (var template in Read<List<MessageTemplate>>("templates"))
        {
            template.Position = position++;
            if (!ids.Contains(template.Id)) db.Templates.Add(template);
        }
        var slugs = await db.Founders.Select(p => p.Slug).ToListAsync();
        db.Founders.AddRange(Read<List<Founder>>("founders").Where(f => !slugs.Contains(f.Slug)));
        var keys = await db.Texts.Select(t => t.Key).ToListAsync();
        foreach (var (key, value) in Read<Dictionary<string, string>>("texts"))
            if (!keys.Contains(key)) db.Texts.Add(new PageText { Key = key, Value = value });
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
    }
}
