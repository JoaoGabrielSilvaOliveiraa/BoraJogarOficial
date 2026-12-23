namespace BeyondTheGame.Application.Services;

public sealed class AdminService(IAdminQueries queries)
{
    public Task<UserPage> SearchAsync(string? query, int page) =>
        queries.SearchAsync(query?.Trim() ?? "", Math.Clamp(page, 1, 100000));
    public Task<Dashboard> DashboardAsync() => queries.DashboardAsync();
    public Task<IEnumerable<LogEntry>> LogsAsync() => queries.LogsAsync();
}
