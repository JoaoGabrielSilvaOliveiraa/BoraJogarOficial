using System.Text.Json;
namespace BeyondTheGame.Application.Contracts;

// Keep the public JSON contract compatible with the original community widgets.
public record PostInput([Required] string Tipo, [Required, MaxLength(160)] string Titulo,
    [Required, MaxLength(4000)] string Conteudo, string? Jogo);
public record CommentInput([Required, MaxLength(600)] string Texto);
public record ReportInput([Required, MaxLength(250)] string Motivo);
public record Member(Guid Id, string Nome, string? Avatar = null);
public record PostView(Guid Id, string Tipo, string? Jogo, string Titulo, string Conteudo, string? Miniatura,
    int Curtidas, int Comentarios, bool Curtiu, long CriadoEm, Member Autor, int CurtidasNaSemana,
    bool Oculto, int Denuncias, string[] Motivos);
public record MemberStats(Member Profile, DateTimeOffset Created, string Role, int Position, int Sights,
    int Drawings, int Clips, int Likes, int Comments, List<HighScore> Scores);
public record CommentView(Guid Id, string Texto, long CriadoEm, Member Autor, bool PodeApagar);
public record Badge(string Id, string Icone, string Nome, string Texto);
public record RoundInput([Required, MaxLength(30)] int[] Tempos, int Cliques);
public record ResultView(int Valor, JsonElement Detalhe, long Quando, Member Usuario);
public record RecordInput([Required] string Modo);
public record AchievementInput([Required, MaxLength(32)] string Secret);
public record DeleteInput([Required, MaxLength(128)] string Password, [Required] string Confirmation);
