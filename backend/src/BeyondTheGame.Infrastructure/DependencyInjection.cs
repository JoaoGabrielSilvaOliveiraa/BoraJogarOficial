using BeyondTheGame.Infrastructure.Repositories;
using Microsoft.Extensions.DependencyInjection;

namespace BeyondTheGame.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connection)
    {
        services.AddDbContext<GameDbContext>(o => o.UseSqlServer(connection));
        services.AddIdentity<Player, IdentityRole<Guid>>(options =>
        {
            options.User.RequireUniqueEmail = true;
            options.Password.RequiredLength = 10;
            options.Password.RequireNonAlphanumeric = false;
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
        }).AddEntityFrameworkStores<GameDbContext>().AddDefaultTokenProviders();
        services.Configure<SecurityStampValidatorOptions>(o => o.ValidationInterval = TimeSpan.Zero);
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<DatabaseSetup>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IAccountRepository, AccountRepository>();
        services.AddScoped<ICommunityRepository, CommunityRepository>();
        services.AddScoped<IFeedRepository, FeedRepository>();
        services.AddScoped<IProgressRepository, ProgressRepository>();
        services.AddScoped<ICommunityNotifications, CommunityNotifications>();
        services.AddScoped<IAdminQueries, AdminQueries>();
        return services;
    }
}
