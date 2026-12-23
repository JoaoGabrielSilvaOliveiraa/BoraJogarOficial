/* =============================================================
   MIRA · NÚCLEO (compartilhado)
   Tudo que entende e desenha uma mira do Valorant, sem mexer na tela:
     COLS        cores padrão do jogo (índice = número da cor no código)
     DEF         mira padrão
     parseCode() lê um código "0;P;c;..." e devolve os ajustes (ou null)
     codeOf()    faz o caminho inverso: ajustes → código
     paint()     desenha a mira num <canvas>
   Usado pelas Ferramentas (mira.js) e pela Comunidade.
   ============================================================= */

const COLS = [
  ["Branco", "#ffffff"],
  ["Verde", "#00ff00"],
  ["Verde-amarelo", "#7fff00"],
  ["Amarelo-verde", "#dfff00"],
  ["Amarelo", "#ffff00"],
  ["Ciano", "#00ffff"],
  ["Rosa", "#ff00ff"],
  ["Vermelho", "#ff0000"],
];
const DEF = {
  c: 0,
  u: "",
  h: 1,
  t: 1,
  o: 0.5,
  d: 0,
  z: 2,
  ib: 1,
  il: 6,
  it: 2,
  io: 3,
  ob: 1,
  ol: 2,
  ot: 2,
  oo: 10,
};
const KEYS = {
  c: "c",
  u: "u",
  h: "h",
  t: "t",
  o: "o",
  d: "d",
  z: "z",
  a: "a",
  "0b": "ib",
  "0t": "it",
  "0l": "il",
  "0v": "iv",
  "0g": "ig",
  "0o": "io",
  "0a": "ia",
  "1b": "ob",
  "1t": "ot",
  "1l": "ol",
  "1v": "ov",
  "1g": "og",
  "1o": "oo",
  "1a": "oa",
};
function parseCode(code) {
  const S = {
    ...DEF,
    a: 1,
    ia: 0.8,
    oa: 0.35,
    iv: null,
    ov: null,
    ig: 0,
    og: 0,
  };
  const tk = String(code).trim().split(";");
  if (tk.length < 2) return null;
  let sec = "G",
    ok = false;
  for (let i = 1; i < tk.length;) {
    const k = tk[i];
    if (k === "P" || k === "A" || k === "S") {
      sec = k;
      i++;
      if (k === "P") ok = true;
      continue;
    }
    const v = tk[i + 1];
    i += 2;
    if (v === undefined) break;
    if (sec === "P" && KEYS[k]) {
      const f = KEYS[k];
      if (f === "u") S.u = v.slice(0, 6).toUpperCase();
      else {
        const n = parseFloat(v);
        if (!isNaN(n)) S[f] = n;
      }
    }
  }
  if (!ok) return null;
  if (S.u && S.c !== 8 && tk.includes("u") && !tk.slice(1).includes("c"))
    S.c = 8;
  if (S.c > 8 || S.c < 0) S.c = 0;
  if (S.c === 8 && !S.u) S.u = "FFFFFF";
  return S;
}
function codeOf(S) {
  const r = ["0", "P", "c", S.c];
  if (S.c === 8) r.push("u", (S.u || "FFFFFF") + "FF");
  r.push(
    "h",
    S.h,
    "t",
    S.t,
    "o",
    S.o,
    "d",
    S.d,
    "z",
    S.z,
    "a",
    S.a ?? 1,
    "0b",
    S.ib,
    "0t",
    S.it,
    "0l",
    S.il,
  );
  if (S.iv != null && S.iv !== S.il) r.push("0g", 1, "0v", S.iv);
  r.push(
    "0o",
    S.io,
    "0a",
    S.ia ?? 1,
    "0m",
    0,
    "0f",
    0,
    "1b",
    S.ob,
    "1t",
    S.ot,
    "1l",
    S.ol,
  );
  if (S.ov != null && S.ov !== S.ol) r.push("1g", 1, "1v", S.ov);
  r.push("1o", S.oo, "1a", S.oa ?? 0.35, "1m", 0, "1f", 0);
  return r.join(";");
}
function paint(c, S, k) {
  const x = c.getContext("2d"),
    W = c.width,
    Hh = c.height,
    cx = Math.floor(W / 2),
    cy = Math.floor(Hh / 2);
  x.clearRect(0, 0, W, Hh);
  const colr = S.c === 8 ? "#" + (S.u || "FFFFFF") : COLS[S.c][1];
  const rects = [];
  const lines = (lh, lv, t, o, a) => {
    if (t <= 0) return;
    const T = t * k,
      O = o * k,
      LH = lh * k,
      LV = (lv ?? lh) * k;
    if (LV > 0)
      rects.push(
        [cx - T / 2, cy - O - LV, T, LV, a],
        [cx - T / 2, cy + O, T, LV, a],
      );
    if (LH > 0)
      rects.push(
        [cx - O - LH, cy - T / 2, LH, T, a],
        [cx + O, cy - T / 2, LH, T, a],
      );
  };
  if (S.ib) lines(S.il, S.iv, S.it, S.io, S.ia ?? 0.8);
  if (S.ob) lines(S.ol, S.ov, S.ot, S.oo, S.oa ?? 0.35);
  if (S.d) {
    const Z = S.z * k;
    rects.push([cx - Z / 2, cy - Z / 2, Z, Z, S.a ?? 1]);
  }
  if (S.h) {
    x.fillStyle = "rgba(0,0,0," + S.o + ")";
    const t = S.t * k;
    rects.forEach(([a, b, w, h]) =>
      x.fillRect(a - t, b - t, w + 2 * t, h + 2 * t),
    );
  }
  rects.forEach(([a, b, w, h, al]) => {
    x.globalAlpha = Math.max(0, Math.min(1, al));
    x.fillStyle = colr;
    x.fillRect(a, b, w, h);
  });
  x.globalAlpha = 1;
}
