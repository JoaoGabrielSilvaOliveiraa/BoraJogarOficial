/* =============================================================
   FERRAMENTAS · CONVERSOR DE SENSIBILIDADE
   Cada jogo tem um valor de giro (yaw). A conta mantém o mesmo giro por movimento do mouse.
   Para adicionar um jogo: coloque ["Nome", yaw] no grupo certo de GRUPOS.
   ============================================================= */

// ===== SENSIBILIDADE =====
// Valor de giro (yaw) de cada jogo: quantos graus a câmera gira por "ponto" do mouse com sensibilidade 1.
// Valores conferidos em csdb.gg/sensitivity-converter (dez/2026). Grupos aparecem como seções na lista.
const GRUPOS = {
  "Mais jogados no Bora Jogar": [
    ["VALORANT", 0.07],
    ["Counter-Strike 2", 0.022],
    ["Apex Legends", 0.022],
    ["Fortnite (sensibilidade em %)", 0.005555],
    ["Marvel Rivals", 0.0219999],
    ["Overwatch 2", 0.0066],
  ],
  "Tiro tático e realista": [
    ["Rainbow Six Siege", 0.00572957795],
    ["Escape from Tarkov", 0.125],
    ["Rust", 0.1125],
    ["PUBG: Battlegrounds", 0.002222],
    ["CS:GO", 0.022],
    ["CS 1.6", 0.022],
    ["Counter-Strike: Source", 0.022],
  ],
  "Call of Duty e Battlefield": [
    ["CoD: Warzone", 0.0066],
    ["CoD: Black Ops 6", 0.0066],
    ["CoD: Modern Warfare III", 0.0066],
    ["Battlefield 2042", 0.0055555],
    ["Battlefield V", 0.0055555],
  ],
  "Arena e hero shooter": [
    ["Deadlock", 0.022],
    ["Destiny 2", 0.0066],
    ["Titanfall 2", 0.022],
    ["Team Fortress 2", 0.022],
    ["Quake Champions", 0.022],
    ["Quake Live", 0.022],
    ["Doom Eternal", 0.022],
  ],
  "Treino de mira e clássicos": [
    ["KovaaK's", 0.022],
    ["Half-Life 2", 0.022],
    ["Left 4 Dead 2", 0.022],
    ["Portal 2", 0.022],
    ["Garry's Mod", 0.022],
  ],
};
// Lista única [nome, yaw] usada nas contas
const G = Object.values(GRUPOS).flat();

["s-from", "s-to"].forEach((id) => {
  let i = 0;
  $(id).innerHTML = Object.entries(GRUPOS)
    .map(
      ([grupo, jogos]) =>
        `<optgroup label="${grupo}">` +
        jogos.map((g) => `<option value="${i++}">${g[0]}</option>`).join("") +
        "</optgroup>",
    )
    .join("");
});
$("s-n").textContent = G.length; // quantidade de jogos, mostrada no aviso
$("s-from").value = G.findIndex((g) => g[0] === "Counter-Strike 2");
$("s-to").value = G.findIndex((g) => g[0] === "VALORANT");
const r3 = (n) =>
  (Math.round(n * 1000) / 1000).toLocaleString("pt-BR", {
    maximumFractionDigits: 3,
  });
function sensi() {
  const a = G[+$("s-from").value],
    b = G[+$("s-to").value],
    s = parseFloat(String($("s-sens").value).replace(",", ".")) || 0,
    d1 = +$("s-dpi").value || 0,
    d2 = +$("s-dpi2").value || 0;
  if (s <= 0 || d1 <= 0 || d2 <= 0) {
    BJ.calculate("sensitivity", null);
    $("s-out").dataset.v = "";
    for (const id of ["s-cm", "s-e1", "s-e2"]) $(id).textContent = "—";
    $("s-out").textContent = "—";
    return;
  }
  const out = (s * a[1] * d1) / (b[1] * d2),
    cm = (360 / (s * a[1] * d1)) * 2.54;
  function display({ output: out, centimeters: cm, sourceEdpi, targetEdpi }) {
    $("s-out").textContent = r3(out);
    $("s-out").dataset.v = (Math.round(out * 1000) / 1000).toString();
    $("s-lab").textContent = "Sensibilidade no " + b[0];
    $("s-cm").textContent = r3(cm);
    $("s-e1").textContent = Math.round(sourceEdpi).toLocaleString("pt-BR");
    $("s-e1l").textContent = "eDPI no " + a[0];
    $("s-e2").textContent = Math.round(targetEdpi).toLocaleString("pt-BR");
    $("s-e2l").textContent = "eDPI no " + b[0];
  }
  display({
    output: out,
    centimeters: cm,
    sourceEdpi: s * d1,
    targetEdpi: out * d2,
  });
  BJ.calculate(
    "sensitivity",
    { source: a[1], target: b[1], value: s, dpi: d1, nextDpi: d2 },
    display,
  );
}
["s-from", "s-to", "s-sens", "s-dpi", "s-dpi2"].forEach((id) =>
  $(id).addEventListener("input", sensi),
);
$("s-cpy").addEventListener("click", (e) =>
  BJ.copy($("s-out").dataset.v || "", e.currentTarget),
);
sensi();
