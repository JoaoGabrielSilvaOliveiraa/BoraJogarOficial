/* =============================================================
   NÚCLEO · MENU DO CELULAR (barra fixa embaixo da tela)
   No celular os links do topo não cabem, então eles viram uma
   barra de abas embaixo, igual a um app. Ela é montada a partir
   dos próprios links do topo: para mudar o menu, mude no HTML.
   ============================================================= */
(() => {
  const links = document.querySelector("nav .links");
  if (!links) return;

  const ICONES = {
    inicio: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    comunidade:
      "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1 20c0-3.3 3.6-6 8-6s8 2.7 8 6v1H1zm17.5-5.8c2.7.4 4.5 2.3 4.5 4.6V21h-4v-1c0-2.2-.9-4.2-2.4-5.6z",
    ferramentas:
      "M21.7 18.6 13 9.9A6 6 0 0 0 5.4 2.6l3.8 3.8-2.8 2.8-3.8-3.8A6 6 0 0 0 9.9 13l8.7 8.7a1 1 0 0 0 1.4 0l1.7-1.7a1 1 0 0 0 0-1.4z",
    gerador:
      "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2.5 12h2l.6-1.8h2.8l.6 1.8h2L11.3 8H9.7zm3.2-3.4L10.5 10l.8 2.6zM16 8h2v8h-2z",
    discord:
      "M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18a19.8 19.8 0 0 0 6 3l1.3-2a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4-2 1 1.3 2a19.7 19.7 0 0 0 6-3c.5-5.1-.8-9.6-3.6-13.6zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z",
  };
  const chave = (txt) =>
    /início/i.test(txt)
      ? "inicio"
      : /comunidade/i.test(txt)
        ? "comunidade"
        : /ferramentas/i.test(txt)
          ? "ferramentas"
          : "gerador";
  const curto = {
    inicio: "Início",
    comunidade: "Comunidade",
    ferramentas: "Ferramentas",
    gerador: "Gerador",
  };

  const barra = document.createElement("nav");
  barra.className = "tabbar";
  barra.setAttribute("aria-label", "Menu");

  const item = (href, k, texto, atual, extra) => {
    const a = document.createElement("a");
    a.href = href;
    if (atual) a.setAttribute("aria-current", "page");
    if (extra) Object.assign(a, extra);
    a.dataset.k = k;
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[k]}" fill="currentColor"/></svg>`;
    const s = document.createElement("span");
    s.textContent = texto;
    a.append(s);
    return a;
  };

  links.querySelectorAll("a").forEach((l) => {
    const k = chave(l.textContent);
    barra.append(
      item(
        l.getAttribute("href"),
        k,
        curto[k],
        l.getAttribute("aria-current") === "page",
      ),
    );
  });
  barra.append(
    item("https://discord.com/invite/uwJ9pJM4Wn", "discord", "Discord", false, {
      target: "_blank",
      rel: "noopener",
    }),
  );
  document.body.append(barra);
})();
