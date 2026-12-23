/* =============================================================
   FERRAMENTAS · ABAS
   Mostra a ferramenta certa pelo endereço (#mira, #cs2, #sensi, #fov, #reflexo, #nick).
   Os clipes agora ficam na Comunidade: links antigos para #clipes são levados para lá. Carregado por último.
   ============================================================= */

// ===== abas pelo endereço =====
const TABS = ["mira", "cs2", "sensi", "fov", "reflexo", "nick"];
if (location.hash === "#clipes") location.replace("/comunidade.html#clipes");
function route() {
  const h = location.hash.slice(1);
  const t = TABS.includes(h) ? h : "mira";
  TABS.forEach((x) => {
    $("p-" + x).classList.toggle("hide", x !== t);
  });
  document.querySelectorAll(".tabs a").forEach((a) => {
    if (a.dataset.t === t) {
      a.setAttribute("aria-current", "page");
      a.scrollIntoView({ block: "nearest", inline: "nearest" }); // no celular, mostra a aba escolhida
    } else a.removeAttribute("aria-current");
  });
  if (t === "mira") draw();
}
addEventListener("hashchange", route);

route();
