using System.Buffers.Binary;
using System.Globalization;
using System.Numerics;
using System.Text;
namespace BeyondTheGame.Application.Services;

// Share strings for the two game's HUD editors. Field names follow the existing editors' JSON.
public sealed record CsSettings(int Altura, int Style, int Recoil, int Dot, int T, byte R, byte G, byte B, byte A,
    byte Or, byte Og, byte Ob, byte Oa, int Thickness, int Outline, int Gap, byte Length, byte Spread, byte Splitdist,
    double Outer, double Ratio, double Inner, double ScopeDot, int ScopeCor);
public sealed record ValorantSettings(int C, string? U, int H, int T, double O, int D, int Z, double? A,
    int Ib, int It, int Il, int? Iv, int Io, double? Ia, int Ob, int Ot, int Ol, int? Ov, int Oo, double? Oa);

public static class GameCodes
{
    private const string Alphabet = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789";
    private static int Hundredths(double v) => (int)Math.Floor(v * 100 + .5);
    public static string Encode(CsSettings c)
    {
        if (c.Style is 3 or 4 or 5 or 6 or 8 or 9) c = c with { Inner = 0, Outer = 1, Ratio = 1 };
        if (c.Gap is < 0 or > 255 || c.Inner != 0 || c.ScopeDot != 1 || c.ScopeCor != 0 ||
            c.Altura is < 0 or > 65535 || c.Outer is < 0.3 or > 1.57 || c.Ratio is < 0 or > 1.27)
            throw new RuleException("Configuração não representável em código.");
        byte[] bytes = new byte[32];
        bytes[1] = 1;
        BinaryPrimitives.WriteUInt16LittleEndian(bytes.AsSpan(2), (ushort)c.Altura);
        bytes[4] = (byte)(c.Style | (c.Recoil != 0 ? 32 : 0) | (c.Dot != 0 ? 64 : 0) | (c.T != 0 ? 128 : 0));
        new byte[] { c.R, c.G, c.B, c.A, c.Or, c.Og, c.Ob, c.Oa }.CopyTo(bytes, 5);
        bytes[13] = (byte)((c.Thickness & 63) | (c.Outline == 1 ? 64 : c.Outline == 2 ? 128 : 0));
        bytes[14] = (byte)c.Gap;
        bytes[16] = c.Length;
        bytes[17] = c.Spread;
        bytes[18] = c.Splitdist;
        var bits = ((Hundredths(c.Outer) - 30) << 6) | (Hundredths(c.Ratio) << 13) | (0x5a0 << 20);
        BinaryPrimitives.WriteInt32LittleEndian(bytes.AsSpan(19), bits);
        bytes[0] = (byte)(bytes.Sum(b => (int)b) & 255);
        var n = new BigInteger(bytes, isUnsigned: true, isBigEndian: true);
        var code = new StringBuilder("CS");
        for (int i = 0; i < 44; i++)
        {
            n = BigInteger.DivRem(n, 57, out var digit);
            code.Append(Alphabet[(int)digit]);
        }
        return code.ToString();
    }

    public static string Encode(ValorantSettings c)
    {
        if (c.C is < 0 or > 8 || c.C == 8 && !string.IsNullOrEmpty(c.U) && (c.U.Length != 6 || !c.U.All(char.IsAsciiHexDigit)))
            throw new RuleException("Cor inválida.");
        var code = new StringBuilder("0;P;c;").Append(c.C);
        if (c.C == 8) code.Append(";u;").Append(string.IsNullOrEmpty(c.U) ? "FFFFFF" : c.U).Append("FF");
        var inv = CultureInfo.InvariantCulture;
        code.Append(inv, $";h;{c.H};t;{c.T};o;{c.O};d;{c.D};z;{c.Z};a;{c.A ?? 1};0b;{c.Ib};0t;{c.It};0l;{c.Il}");
        if (c.Iv != null && c.Iv != c.Il) code.Append(inv, $";0g;1;0v;{c.Iv}");
        code.Append(inv, $";0o;{c.Io};0a;{c.Ia ?? 1};0m;0;0f;0;1b;{c.Ob};1t;{c.Ot};1l;{c.Ol}");
        if (c.Ov != null && c.Ov != c.Ol) code.Append(inv, $";1g;1;1v;{c.Ov}");
        code.Append(inv, $";1o;{c.Oo};1a;{c.Oa ?? .35};1m;0;1f;0");
        return code.ToString();
    }
}
