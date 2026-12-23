using System.Text;
namespace BeyondTheGame.Application.Services;

public record Sensitivity(double Output, double Centimeters, double SourceEdpi, double TargetEdpi);
public record ViewAngles(double Horizontal, double Vertical, double Standard, double Wide);
public record Zoom(double Multiplier, double Angle, double Magnification);
public static class GameTools
{
    private static double Tangent(double angle) => Math.Tan(angle * Math.PI / 360);
    private static double Angle(double tangent) => Math.Atan(tangent) * 360 / Math.PI;

    private static void Require(bool condition)
    {
        if (!condition) throw new RuleException("Confira os valores da calculadora.");
    }

    public static Sensitivity ConvertSensitivity(double source, double target, double value, double dpi, double nextDpi)
    {
        Require(source is > 0.000001 and <= 10 && target is > 0.000001 and <= 10 && value is > 0.0000001 and <= 100000
            && dpi is >= 1 and <= 1000000 && nextDpi is >= 1 and <= 1000000);
        var degrees = value * source * dpi;
        var output = degrees / (target * nextDpi);
        return new(output, 360 / degrees * 2.54, value * dpi, output * nextDpi);
    }

    public static ViewAngles View(double aspect, double degrees, double reference)
    {
        Require(degrees is > 0 and < 180 && aspect is >= 0.1 and <= 10 && reference is >= 0.1 and <= 10);
        double vertical = Tangent(degrees) / reference;
        return new(Angle(vertical * aspect), Angle(vertical), Angle(vertical * 4 / 3), Angle(vertical * 16 / 9));
    }

    public static Zoom Scale(double horizontal, double amount, bool byFactor, double method)
    {
        Require(horizontal is > 0 and < 180 && (byFactor ? amount is >= 0.0001 and < 100000 : amount is > 0 and < 180)
            && method is 0 or 0.5625 or 0.75 or 1 or 360);
        double original = Tangent(horizontal);
        double target = byFactor ? original / amount : Tangent(amount);
        double multiplier = method switch
        {
            360 => 1,
            0 => target / original,
            _ => Math.Atan(method * target) / Math.Atan(method * original)
        };
        return new(multiplier, Angle(target), original / target);
    }

    // Build substitution tables once. Players' actual nicknames never have to leave the browser.
    private static readonly (int Upper, int Lower, int Digit)[] Fonts = [
        (0x1d400,0x1d41a,0x1d7ce),(0x1d468,0x1d482,0),(0x1d4d0,0x1d4ea,0),
        (0x1d56c,0x1d586,0),(0x1d538,0x1d552,0x1d7d8),(0x1d670,0x1d68a,0x1d7f6),
        (0x1d5d4,0x1d5ee,0x1d7ec),(0,0,0),(0x24b6,0x24d0,0),(0x1f150,0x1f150,0),
        (0x1f130,0x1f130,0),(0x1f170,0x1f170,0)];
    public static readonly IReadOnlyList<Dictionary<string, string>> Alphabets =
        Enumerable.Range(0, 16).Select(i => Enumerable.Range(32, 95).ToDictionary(c => ((char)c).ToString(), c => Glyph(i, (char)c))).ToArray();

    private static string Glyph(int i, char c)
    {
        const string small = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ", flipped = "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz";
        int k = char.ToLowerInvariant(c) - 'a';
        if (i is 7 or 15 && k is >= 0 and < 26) return (i == 7 ? small : flipped)[k].ToString();
        if (i == 12) return c == ' ' ? "　" : char.ConvertFromUtf32(c + 0xfee0);
        if (i == 13 && c != ' ') return c + "̶";
        if (i == 14) return c + "̲";
        if (i >= Fonts.Length) return c.ToString();
        if (i == 4 && "CHNPQRZ".IndexOf(c) is var index && index >= 0) return "ℂℍℕℙℚℝℤ"[index].ToString();
        if (i == 8 && c == '0') return "⓪";
        var f = Fonts[i];
        var start = char.IsAsciiLetterUpper(c) ? f.Upper : char.IsAsciiLetterLower(c) ? f.Lower : char.IsAsciiDigit(c) ? f.Digit : 0;
        return start == 0 ? c.ToString() : char.ConvertFromUtf32(start + (char.IsAsciiDigit(c) ? c - '0' : k));
    }
}
