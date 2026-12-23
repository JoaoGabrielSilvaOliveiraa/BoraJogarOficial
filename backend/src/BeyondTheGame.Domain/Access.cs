namespace BeyondTheGame.Domain;

public static class Roles
{
    public const string User = "User";
    public const string Admin = "Admin";
    public const string Owner = "Owner";
    public const string Staff = Admin + "," + Owner;

    public static bool CanManage(string actor, string target) =>
        (actor, target) is (Owner, User or Admin) or (Admin, User);
}

public sealed record Actor(Guid Id, string Role);
public sealed class RuleException(string message, int status = 400) : Exception(message)
{
    public int Status { get; } = status;
    public static RuleException Forbidden() => new("Sem permissão para essa ação.", 403);
    public static RuleException Missing() => new("Registro não encontrado.", 404);
}
