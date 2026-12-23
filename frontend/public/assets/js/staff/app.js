/* =============================================================
   STAFF
   Contatos da staff. Para adicionar alguém, copie o bloco do Rion no HTML.
   ============================================================= */
{
  const IDS = [
    ["DISCORD", "rionbtg", "Adicione como amigo ou chame no servidor"],
    ["RIOT ID (VALORANT, LOL E TFT)", "BTG Rion#BTG", "Pra adicionar no jogo"],
  ];
  const box = document.getElementById("ids");
  IDS.forEach(([l, v, h]) => {
    const d = document.createElement("div");
    d.className = "id";
    const t = document.createElement("div");
    const s = document.createElement("small");
    s.textContent = l;
    const b = document.createElement("b");
    b.textContent = v;
    const x = document.createElement("small");
    x.style.cssText = "font-weight:400;letter-spacing:0;margin-top:2px";
    x.textContent = h;
    t.append(s, b, x);
    const c = document.createElement("button");
    c.className = "copy";
    c.textContent = "Copiar";
    c.addEventListener("click", () => BJ.copy(v, c));
    d.append(t, c);
    box.append(d);
  });
}
