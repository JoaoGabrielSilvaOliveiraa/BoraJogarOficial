namespace BeyondTheGame.Infrastructure.Persistence;

public sealed class UnitOfWork(GameDbContext db) : IUnitOfWork
{
    public void Audit(Guid? user, string action, string target) =>
        db.AuditLogs.Add(new AuditLog { UserId = user, Action = action, Target = target });
    public Task CommitAsync() => db.SaveChangesAsync();
    public async Task ExecuteAsync(Func<Task> operation)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await operation();
        await CommitAsync();
        await transaction.CommitAsync();
    }
}
