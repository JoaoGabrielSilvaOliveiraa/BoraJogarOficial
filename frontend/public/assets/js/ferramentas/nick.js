/* =============================================================
   FERRAMENTAS · NICK ESTILIZADO
   Estilos de letra (ST) e enfeites (DEC).
   ============================================================= */

// ===== NICK =====
const cp = String.fromCodePoint;
const math = (up, lo, dg, ex) => (ch) => {
  const c = ch.codePointAt(0);
  if (ex && ex[ch]) return ex[ch];
  if (c >= 65 && c <= 90 && up != null) return cp(up + c - 65);
  if (c >= 97 && c <= 122 && lo != null) return cp(lo + c - 97);
  if (c >= 48 && c <= 57 && dg != null) return cp(dg + c - 48);
  return ch;
};
const SC = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const UD = {
  a: "ɐ",
  b: "q",
  c: "ɔ",
  d: "p",
  e: "ǝ",
  f: "ɟ",
  g: "ƃ",
  h: "ɥ",
  i: "ᴉ",
  j: "ɾ",
  k: "ʞ",
  l: "l",
  m: "ɯ",
  n: "u",
  o: "o",
  p: "d",
  q: "b",
  r: "ɹ",
  s: "s",
  t: "ʇ",
  u: "n",
  v: "ʌ",
  w: "ʍ",
  x: "x",
  y: "ʎ",
  z: "z",
};
const DS = { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" };
const ST = [
  ["Negrito", math(0x1d400, 0x1d41a, 0x1d7ce)],
  ["Itálico negrito", math(0x1d468, 0x1d482, null)],
  ["Cursiva", math(0x1d4d0, 0x1d4ea, null)],
  ["Gótico", math(0x1d56c, 0x1d586, null)],
  ["Contorno", math(0x1d538, 0x1d552, 0x1d7d8, DS)],
  ["Monoespaçado", math(0x1d670, 0x1d68a, 0x1d7f6)],
  ["Sem serifa negrito", math(0x1d5d4, 0x1d5ee, 0x1d7ec)],
  [
    "Versalete",
    (ch) => {
      const l = ch.toLowerCase();
      return l >= "a" && l <= "z" ? SC[l.charCodeAt(0) - 97] : ch;
    },
  ],
  ["Bolhas", math(0x24b6, 0x24d0, null, { 0: "⓪" })],
  [
    "Bolhas escuras",
    (ch) => {
      const u = ch.toUpperCase();
      return u >= "A" && u <= "Z" ? cp(0x1f150 + u.charCodeAt(0) - 65) : ch;
    },
  ],
  [
    "Quadrados",
    (ch) => {
      const u = ch.toUpperCase();
      return u >= "A" && u <= "Z" ? cp(0x1f130 + u.charCodeAt(0) - 65) : ch;
    },
  ],
  [
    "Quadrados escuros",
    (ch) => {
      const u = ch.toUpperCase();
      return u >= "A" && u <= "Z" ? cp(0x1f170 + u.charCodeAt(0) - 65) : ch;
    },
  ],
  [
    "Largo",
    (ch) => {
      const c = ch.codePointAt(0);
      return c >= 33 && c <= 126 ? cp(c + 0xfee0) : ch === " " ? "　" : ch;
    },
  ],
  ["Riscado", (ch) => (ch === " " ? ch : ch + "̶")],
  ["Sublinhado", (ch) => ch + "̲"],
  ["De ponta-cabeça", null],
];
const DEC = [
  ["Nenhum", "", ""],
  ["꧁ ꧂", "꧁ ", " ꧂"],
  ["★彡 彡★", "★彡 ", " 彡★"],
  ["『 』", "『", "』"],
  ["【 】", "【", "】"],
  ["⚔ ⚔", "⚔ ", " ⚔"],
  ["🐉 🐉", "🐉 ", " 🐉"],
  ["•°¯`•• ••´¯°•", "•°¯`•• ", " ••´¯°•"],
  ["✧ ✧", "✧ ", " ✧"],
];
$("n-dec").innerHTML = DEC.map(
  (d, i) => '<option value="' + i + '">' + d[0] + "</option>",
).join("");
let alphabets;
function nick() {
  const raw = $("n-in").value || "Bora Jogar",
    t = raw.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const d = DEC[+$("n-dec").value];
  const ul = $("n-out");
  ul.textContent = "";
  ST.forEach(([n, f], i) => {
    const table = alphabets?.[i];
    const s = f
      ? [...t].map((c) => table?.[c] ?? f(c)).join("")
      : [...t.toLowerCase()]
          .reverse()
          .map((c) => table?.[c] || UD[c] || c)
          .join("");
    const v = d[1] + s + d[2];
    const li = document.createElement("li"),
      sp = document.createElement("span"),
      sm = document.createElement("small");
    sm.textContent = n;
    sp.append(sm, document.createTextNode(v));
    const b = document.createElement("button");
    b.className = "copy";
    b.textContent = "Copiar";
    b.addEventListener("click", () => BJ.copy(v, b));
    li.append(sp, b);
    ul.append(li);
  });
}
["n-in", "n-dec"].forEach((id) => $(id).addEventListener("input", nick));
nick();

BJ.calculate("alphabets", {}, (data) => {
  alphabets = data;
  nick();
});
