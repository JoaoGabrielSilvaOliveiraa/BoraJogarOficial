/* =============================================================
   GERADOR · PÁGINA
   Dragão do topo, faixa de exemplos e segredos desta página.
   ============================================================= */

const still = BJ.still;

// Dragão: brasas subindo e leve inclinação com o mouse
const em = $("embers");
for (let i = 0; i < 22; i++) {
  const e = document.createElement("i");
  e.style.left = 15 + Math.random() * 70 + "%";
  e.style.setProperty("--dx", Math.random() * 60 - 30 + "px");
  e.style.animationDuration = 4 + Math.random() * 5 + "s";
  e.style.animationDelay = -Math.random() * 8 + "s";
  em.append(e);
}
const dimg = $("dimg");
if (!still)
  addEventListener("pointermove", (e) => {
    if (BJ.timeStopped) return;
    const x = e.clientX / innerWidth - 0.5,
      y = e.clientY / innerHeight - 0.5;
    dimg.style.transform =
      "rotateY(" +
      x * 12 +
      "deg) rotateX(" +
      -y * 8 +
      "deg) translate(" +
      x * 14 +
      "px," +
      y * 10 +
      "px)";
  });
$("ntpl").textContent = TPL.length;

// faixa de exemplos
const SH = [
  "truck",
  "lixo",
  "ace",
  "bj",
  "train",
  "bot",
  "mvp",
  "diff",
  "nt",
  "bronze",
  "trophy",
  "spike",
  "skull",
  "clutch",
  "onetap",
  "rat",
  "joia",
  "chora",
];
const cards = SH.map((id) => {
  const t = TPL.find((x) => x.id === id),
    up = (v) => String(v || "").toUpperCase();
  const r = tpl(
    id,
    {
      top: up(t.top),
      mid: up(t.mid),
      bot: up(t.bot),
      pct: t.pct,
      art: t.art,
    },
    26,
  ).rows.map((x) => center(x, 26, " ").replace(/ /g, "░"));
  return [t.n, r.join("\n")];
});
const tr = $("track");
[...cards, ...cards].forEach(([t, a]) => {
  const d = document.createElement("div");
  d.className = "mini";
  const s = document.createElement("span");
  s.textContent = t;
  const p = document.createElement("pre");
  setGrid(p, a);
  d.append(s, p);
  tr.append(d);
});
setGrid($("b-big"), big("BORA JOGAR", 26).rows.join("\n"));

// (o segredo do dragão, 5 cliques, fica no nucleo/segredos.js e vale pra home também)

// O rodapé também usa o ouvinte compartilhado do núcleo.
