/* =============================================================
   GERADOR · TEXTO
   Fonte de letras grandes (3 linhas) e funções que quebram e centralizam o texto.
   ============================================================= */

// Fonte das letras grandes: cada caractere tem 3 linhas.
const G = {
  A: ["█▀█", "█▀█", "▀░▀"],
  B: ["█▀▄", "█▀▄", "▀▀░"],
  C: ["█▀▀", "█░░", "▀▀▀"],
  D: ["█▀▄", "█░█", "▀▀░"],
  E: ["█▀▀", "█▀▀", "▀▀▀"],
  F: ["█▀▀", "█▀░", "▀░░"],
  G: ["█▀▀", "█░█", "▀▀▀"],
  H: ["█░█", "█▀█", "▀░▀"],
  I: ["█", "█", "▀"],
  J: ["░░█", "▄░█", "▀▀▀"],
  K: ["█░█", "█▀▄", "▀░▀"],
  L: ["█░░", "█░░", "▀▀▀"],
  M: ["█▀▄▀█", "█░▀░█", "▀░░░▀"],
  N: ["█▄░█", "█░▀█", "▀░░▀"],
  O: ["█▀█", "█░█", "▀▀▀"],
  P: ["█▀█", "█▀▀", "▀░░"],
  Q: ["█▀█", "█░█", "▀▀▄"],
  R: ["█▀█", "█▀▄", "▀░▀"],
  S: ["█▀▀", "▀▀█", "▀▀▀"],
  T: ["▀█▀", "░█░", "░▀░"],
  U: ["█░█", "█░█", "▀▀▀"],
  V: ["█░█", "█░█", "░▀░"],
  W: ["█░░░█", "█░█░█", "░▀░▀░"],
  X: ["█░█", "▄▀▄", "▀░▀"],
  Y: ["█░█", "▀█▀", "░▀░"],
  Z: ["▀▀█", "▄▀░", "▀▀▀"],
  0: ["█▀█", "█░█", "▀▀▀"],
  1: ["▄█", "░█", "░▀"],
  2: ["▀▀█", "█▀▀", "▀▀▀"],
  3: ["▀▀█", "░▀█", "▀▀▀"],
  4: ["█░█", "▀▀█", "░░▀"],
  5: ["█▀▀", "▀▀█", "▀▀▀"],
  6: ["█▀▀", "█▀█", "▀▀▀"],
  7: ["▀▀█", "░░█", "░░▀"],
  8: ["█▀█", "█▀█", "▀▀▀"],
  9: ["█▀█", "▀▀█", "▀▀▀"],
  "!": ["█", "█", "▄"],
  "?": ["▀▀█", "░█▀", "░▄░"],
  ".": ["░", "░", "▄"],
  ",": ["░", "░", "▄"],
  "-": ["░░", "▀▀", "░░"],
  ":": ["▄", "▄", "░"],
  "+": ["▄█▄", "░▀░", "░░░"],
  "=": ["▀▀", "▀▀", "░░"],
  "'": ["█", "░", "░"],
  "(": ["▄▀", "█░", "░▀"],
  ")": ["▀▄", "░█", "▀░"],
  "/": ["░░█", "░█░", "▀░░"],
  " ": ["░", "░", "░"],
};

const clean = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
function center(s, W, f) {
  s = s.slice(0, W);
  const l = Math.floor((W - s.length) / 2);
  return f.repeat(l) + s + f.repeat(W - s.length - l);
}
function wrapWords(t, max) {
  const out = [];
  let cur = "";
  for (let w of t.split(/\s+/).filter(Boolean)) {
    while (w.length > max) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      out.push(w.slice(0, max));
      w = w.slice(max);
    }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= max) cur += " " + w;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out;
}
function glyph(c) {
  return G[c] || G["?"];
}
function wordRows(chars) {
  const g = chars.map(glyph);
  return [0, 1, 2].map((i) => g.map((x) => x[i]).join("░"));
}
function big(t, W) {
  t = clean(t).toUpperCase();
  const lines = [];
  let warn = "";
  let cur = [];
  const width = (a) => (a.length ? wordRows(a)[0].length : 0);
  const words = t
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [...w]);
  for (let w of words) {
    while (width(w) > W) {
      let k = w.length;
      while (k > 1 && width(w.slice(0, k)) > W) k--;
      if (cur.length) {
        lines.push(cur);
        cur = [];
      }
      lines.push(w.slice(0, k));
      w = w.slice(k);
      warn = "Uma palavra era larga demais e foi quebrada no meio.";
    }
    if (!w.length) continue;
    const tryL = cur.length ? [...cur, " ", ...w] : w;
    if (width(tryL) <= W) cur = tryL;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur.length) lines.push(cur);
  const rows = [];
  lines.forEach((l, i) => {
    if (i) rows.push("");
    wordRows(l).forEach((r) => rows.push(r));
  });
  return { rows, warn, raw: true };
}
function box(t, W, keep) {
  if (!keep) t = t.toUpperCase();
  const lines = wrapWords(t, W - 2);
  return { rows: lines, warn: "" };
}
