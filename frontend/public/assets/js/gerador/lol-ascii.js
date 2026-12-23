/* =============================================================
   GERADOR LoL · ASCII PARA LOBBY E PRIVADO
   Linhas de 25 caracteres e limite de 200 caracteres por mensagem.
   ============================================================= */

// ===== ASCII do LoL (lobby e privado) =====
const LW = 25,
  LLIM = 200;
let lak = "tpl",
  lpriv = false;
function lolRows(maxRows) {
  let core;
  if (lak === "big") {
    const g = big($("la-big").value, LW);
    core = { rows: g.rows, warn: g.warn };
  } else {
    const t = TPL.find((x) => x.id === $("la-tpl").value);
    core = tpl(
      t.id,
      {
        mid: t.mid ? String($("la-big").value || t.mid).toUpperCase() : "",
        art: t.art,
        pct: t.pct,
        top: "",
        bot: "",
      },
      LW,
    );
  }
  const top = lines($("la-top").value.toUpperCase(), LW),
    bot = lines($("la-bot").value.toUpperCase(), LW);
  let r = joinParts(top, core.rows, bot);
  if (r.length > maxRows) r = [...top, ...core.rows, ...bot];
  if (r.length + 2 <= maxRows) r = ["", ...r, ""];
  return {
    rows: r.map((x) => center(x, LW, " ").replace(/ /g, "░")),
    warn: core.warn,
  };
}
function lolPrefix() {
  const nk = $("la-nick").value.trim();
  if (!lpriv || !nk) return { nk: "", p: "" };
  const used = [...nk].length + 2,
    k = LW - (used % LW) + (parseInt($("la-adj").value) || 0);
  return { nk, p: k > 0 ? "░".repeat(k) : "" };
}
function renderLA() {
  $("la-tplw").classList.toggle("hide", lak !== "tpl");
  const t = TPL.find((x) => x.id === $("la-tpl").value);
  $("la-bigw").classList.toggle("hide", lak === "tpl" && !(t && t.k === "big"));
  $("la-privw").classList.toggle("hide", !lpriv);
  $("la-hint").classList.toggle("hide", lpriv);
  const pf = lolPrefix(),
    pl = pf.p ? [...pf.p].length + 1 : 0,
    maxRows = Math.floor((LLIM - pl + 1) / (LW + 1));
  const o = lolRows(maxRows),
    msg = (pf.p ? pf.p + " " : "") + o.rows.join(" "),
    n = [...msg].length;
  setGrid(
    $("la-pre"),
    (pf.p ? pf.nk + ": " + pf.p + "\n" : "") + o.rows.join("\n"),
  );
  $("la-meta").textContent =
    n + " / " + LLIM + " caracteres · " + o.rows.length + " linhas";
  const w = $("la-warn");
  let m = "";
  if (n > LLIM)
    m =
      "Passou de 200 caracteres: o LoL vai cortar o final. Encurte os textos de cima e de baixo ou use menos letras.";
  else if (o.warn) m = o.warn;
  w.textContent = m;
  w.classList.toggle("hide", !m);
  $("la-copy").dataset.msg = msg;
}
{
  const fit = TPL.filter((t) => {
    if (t.k === "truck" || t.k === "search") return false;
    const r = tpl(
      t.id,
      {
        mid: String(t.mid || "").toUpperCase(),
        art: t.art,
        pct: t.pct,
        top: "",
        bot: "",
      },
      LW,
    );
    return !r.warn && r.rows.length <= 5;
  });
  $("la-tpl").innerHTML = tplOptions(
    fit.filter((t) => t.g !== "v"),
    "l",
  );
}
$("la-tpl").addEventListener("change", () => {
  const t = TPL.find((x) => x.id === $("la-tpl").value);
  $("la-top").value = String(t.top || "")
    .split("\n")[0]
    .slice(0, 23);
  $("la-bot").value = String(t.bot || "")
    .split("\n")[0]
    .slice(0, 23);
  if (t.mid) $("la-big").value = t.mid;
  renderLA();
});
document.querySelectorAll("#lak button").forEach((b) =>
  b.addEventListener("click", () => {
    lak = b.dataset.k;
    document
      .querySelectorAll("#lak button")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (lak === "tpl") $("la-tpl").dispatchEvent(new Event("change"));
    else renderLA();
  }),
);
["la-big", "la-top", "la-bot", "la-nick", "la-adj"].forEach((i) =>
  $(i).addEventListener("input", renderLA),
);
$("la-copy").addEventListener("click", async () => {
  const b = $("la-copy"),
    m = b.dataset.msg || "";
  try {
    await navigator.clipboard.writeText(m);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = m;
    document.body.append(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    ta.remove();
  }
  b.textContent = "Copiado!";
  b.classList.add("ok");
  setTimeout(() => {
    b.textContent = "Copiar";
    b.classList.remove("ok");
  }, 1500);
});
try {
  const v = localStorage.getItem("bj-lnick");
  if (v) $("la-nick").value = v;
} catch (e) {}
$("la-nick").addEventListener("input", () => {
  try {
    localStorage.setItem("bj-lnick", $("la-nick").value);
  } catch (e) {}
});

// abre a aba já com o primeiro modelo carregado
$("la-tpl").dispatchEvent(new Event("change"));
