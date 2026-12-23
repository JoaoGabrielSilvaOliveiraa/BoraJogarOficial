namespace BeyondTheGame.Application.Interfaces;

public interface IFeedRepository
{
    Task<List<PostView>> ReadAsync(Guid? viewer, string? type = null, string? game = null,
        int page = 0, bool popular = false, Guid? author = null, bool reports = false, bool week = false, Guid? post = null);
    Task<MemberStats?> MemberAsync(Guid user);
    Task<CommunityArt> LockPostAsync(Guid id, bool hidden = false);
    Task<List<CommentView>> CommentsAsync(Actor? actor, Guid id);
    Task<Comment> CommentAsync(Guid id);
    Task<bool> ToggleLikeAsync(Guid id, Guid user);
    Task<int> LikeCountAsync(Guid id);
    Task<List<CommunityArt>> RecentPostsAsync(Guid user);
    Task<List<DateTimeOffset>> RecentCommentsAsync(Guid user);
    Task<int> ReportCountAsync(Guid id);
    Task<int> CommentCountAsync(Guid id);
    void Add(CommunityArt post);
    void Add(Comment comment);
    void Remove(Comment comment);
    Task AddReportAsync(Report report);
    Task ClearReportsAsync(Guid id);
}
public interface ICommunityNotifications
{
    Task<string?> ThumbnailAsync(string reference);
    Task NotifyAsync(CommunityArt post, bool report, string? reason = null, int count = 0);
}
public interface IProgressRepository
{
    Task<List<string>> DiscoveriesAsync(Guid id);
    void Add(Discovery item);
    Task<int> StartsAsync(Guid user);
    void Add(Challenge round);
    Task<Challenge?> ConsumeAsync(Guid id, Guid user);
    Task<HighScore?> ScoreAsync(Guid user, string mode);
    void Add(HighScore record);
    Task<(List<ResultView> Top, int? Rank)> LeaderboardAsync(string mode, Guid? viewer);
    void Remove(HighScore record);
    Task<object> ExportAsync(Guid id);
    Task DeleteAccountAsync(Guid id, string password);
}
