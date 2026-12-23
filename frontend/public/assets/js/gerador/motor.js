/* =============================================================
   GERADOR · MOTOR
   Monta as linhas de cada modelo e desenha a prévia alinhada.
   ============================================================= */

function artRows(name) {
  const a = ART[name] || ART.skull;
  const m = Math.max(...a.map((x) => x.length));
  return a.map((x) => x.padEnd(m, " "));
}
function lines(txt, W) {
  const out = [];
  String(txt || "")
    .split("\n")
    .forEach((l) => {
      l = l.trim();
      if (l) out.push(...wrapWords(l, W - 2));
      else out.push("");
    });
  while (out.length && out[0] === "") out.shift();
  while (out.length && out[out.length - 1] === "") out.pop();
  return out;
}
function joinParts(...ps) {
  const r = [];
  ps.filter((p) => p && p.length).forEach((p, i) => {
    if (i) r.push("");
    r.push(...p);
  });
  return r;
}
function tpl(id, f, W) {
  const t = TPL.find((x) => x.id === id) || TPL[0];
  f = f || t;
  const top = lines(f.top, W),
    bot = lines(f.bot, W);
  let warn = "";
  if (t.k === "truck") {
    const cw = W - 10,
      cargo = [];
    String(f.top || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => cargo.push(...wrapWords(s, cw)));
    while (cargo.length < 2) cargo.push("");
    const body = cargo.map(
      (s, i) =>
        (i === 0 ? "───▄▄██▌█" : "▄▄▄▌▐██▌█") + center(s, cw, " ") + "▌",
    );
    const truck = [
      "──────▄▌▐" + "▀".repeat(cw) + "▌",
      ...body,
      "███████▌█" + "▄".repeat(cw) + "▌",
      "▀(⊙)▀▀▀▀(⊙)(⊙)" + "▀".repeat(Math.max(0, W - 18)) + "(⊙)▀",
    ];
    return { rows: joinParts(truck, bot), warn: "" };
  }
  if (t.k === "bar") {
    const p = Math.max(0, Math.min(100, +f.pct || 0)),
      bw = Math.min(W - 8, 18),
      fill = Math.round((bw * p) / 100);
    return {
      rows: joinParts(
        top,
        ["▇".repeat(fill) + "▢".repeat(bw - fill) + " " + p + "%"],
        bot,
      ),
      warn: "",
    };
  }
  if (t.k === "search") {
    const q = String(f.mid || "").slice(0, W - 6);
    return {
      rows: joinParts(
        top,
        [
          "┌" + "─".repeat(W - 6) + "┐",
          "│" + center(q, W - 6, " ") + "│",
          "└" + "─".repeat(W - 6) + "┘",
        ],
        bot,
      ),
      warn: "",
    };
  }
  if (t.k === "art") {
    const a = artRows(f.art || t.art);
    if (a[0].length > W)
      warn = "Esse desenho é mais largo que a linha: aumente a largura.";
    return { rows: joinParts(top, a, bot), warn };
  }
  const g = big(f.mid || "", W);
  return { rows: joinParts(top, g.rows, bot), warn: g.warn };
}

function setGrid(el, text) {
  el.textContent = "";
  const f = document.createDocumentFragment();
  String(text)
    .split("\n")
    .forEach((ln, i) => {
      if (i) f.append("\n");
      for (const ch of ln) {
        const c = document.createElement("i");
        c.textContent = ch;
        f.append(c);
      }
    });
  el.append(f);
}
function measureCell() {
  try {
    const t = document.createElement("pre");
    t.className = "probe";
    t.style.cssText =
      "position:absolute;visibility:hidden;font:100px/1 'Noto Sans Mono','DejaVu Sans Mono',Consolas,monospace;margin:0";
    t.textContent = "█";
    document.body.append(t);
    const w = t.getBoundingClientRect().width;
    t.remove();
    if (w > 20)
      document.documentElement.style.setProperty(
        "--cw",
        (w / 100).toFixed(3) + "em",
      );
  } catch (e) {}
}
measureCell();
if (document.fonts)
  document.fonts.ready.then(() => {
    measureCell();
  });
