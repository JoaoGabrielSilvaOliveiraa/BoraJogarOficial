namespace BeyondTheGame.Application.Services;

public static class ChallengeRules
{
    // Mulberry32 matches the browser practice mode, including unsigned overflow.
    private sealed class Sequence(long seed)
    {
        private uint state = (uint)seed;
        public double Next()
        {
            unchecked
            {
                var t = state += 0x6d2b79f5;
                t = (t ^ (t >> 15)) * (t | 1u);
                t ^= t + (t ^ (t >> 7)) * (t | 61u);
                return (t ^ (t >> 14)) / 4294967296.0;
            }
        }
    }
    private static int Round(double n) => (int)Math.Floor(n + .5);
    public static int[] Delays(long seed)
    {
        var r = new Sequence(seed);
        return Enumerable.Range(0, 5).Select(_ => Round(1500 + r.Next() * 2500)).ToArray();
    }
    public static object[] Targets(long seed)
    {
        var r = new Sequence(seed);
        return Enumerable.Range(0, 30).Select(_ => new { x = .08 + r.Next() * .84, y = .1 + r.Next() * .8 }).ToArray();
    }
    public static void ValidateMode(string mode)
    {
        if (mode is not ("reflexo" or "mira")) throw RuleException.Missing();
    }
    public static (int Value, object Details) Score(Challenge round, RoundInput input, DateTimeOffset now)
    {
        ValidateMode(round.Mode);
        var elapsed = now - round.StartedAt;
        if (elapsed > TimeSpan.FromMinutes(10)) throw new RuleException("Partida expirada.", 410);
        bool reaction = round.Mode == "reflexo";
        var times = input.Tempos;
        if (times.Length != (reaction ? 5 : 30) || times.Any(t => reaction ? t is < 100 or > 1000 : t is < 120 or > 4000)
            || (!reaction && input.Cliques is < 30 or > 300))
            throw new RuleException("Resultado incompleto ou impossível.");
        var total = times.Sum();
        if (elapsed.TotalMilliseconds + 250 < total + (reaction ? Delays(round.Seed).Sum() : 0))
            throw new RuleException("Os tempos não batem com a partida.");
        int average = Round((double)total / times.Length);
        if (reaction) return (average, new { tempos = times });
        var accuracy = 30.0 / input.Cliques;
        return (Round(100000 * accuracy / average), new { media = average, precisao = Round(accuracy * 1000) / 10.0 });
    }
}
