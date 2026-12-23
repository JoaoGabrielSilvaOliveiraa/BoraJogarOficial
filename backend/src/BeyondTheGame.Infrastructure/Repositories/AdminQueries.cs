using Dapper;

namespace BeyondTheGame.Infrastructure.Repositories;

public sealed class AdminQueries(GameDbContext db) : IAdminQueries
{
    public async Task<UserPage> SearchAsync(string query, int page)
    {
        const int size = 12;
        const string sql = """
            SELECT COUNT(*) FROM [Identity].[Users]
            WHERE CHARINDEX(@query, UserName) > 0 OR CHARINDEX(@query, Email) > 0;
            SELECT u.Id, u.UserName AS Username, u.Email, r.Name AS Role, u.Banned,
                   u.BanReason, u.CreatedAt, u.LastLogin
            FROM [Identity].[Users] u
            JOIN [Identity].[UserRoles] ur ON ur.UserId = u.Id
            JOIN [Identity].[Roles] r ON ur.RoleId = r.Id
            WHERE CHARINDEX(@query, u.UserName) > 0 OR CHARINDEX(@query, u.Email) > 0
            ORDER BY u.CreatedAt DESC, u.Id
            OFFSET @offset ROWS FETCH NEXT @size ROWS ONLY;
            """;
        using var batch = await db.Database.GetDbConnection().QueryMultipleAsync(sql, new { query, offset = (page - 1) * size, size });
        var total = await batch.ReadSingleAsync<int>();
        return new(await batch.ReadAsync<UserRow>(), total, page, size);
    }

    public Task<Dashboard> DashboardAsync() => db.Database.GetDbConnection().QuerySingleAsync<Dashboard>("""
        SELECT (SELECT COUNT(*) FROM [Identity].[Users]) AS Users,
            (SELECT COUNT(*) FROM [Identity].[Users] WHERE Banned = 1) AS Banned,
            (SELECT COUNT(*) FROM dbo.Arts WHERE Kind = N'ascii' AND Hidden = 0) AS Arts,
            (SELECT COUNT(*) FROM dbo.Templates WHERE Hidden = 0) AS Templates,
            (SELECT COUNT(*) FROM dbo.Favorites) AS Favorites
        """);

    public Task<IEnumerable<LogEntry>> LogsAsync() => db.Database.GetDbConnection().QueryAsync<LogEntry>("""
        SELECT TOP (100) a.Id, COALESCE(u.UserName, N'Console') AS Username, a.CreatedAt, a.Action, a.Target
        FROM dbo.AuditLogs a LEFT JOIN [Identity].[Users] u ON u.Id = a.UserId
        ORDER BY a.Id DESC
        """);
}
