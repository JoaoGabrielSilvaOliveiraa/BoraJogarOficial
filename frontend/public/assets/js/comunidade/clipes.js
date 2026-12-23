/* =============================================================
   COMUNIDADE · CLIPES (YouTube, Twitch e Medal)
   O servidor guarda só "plataforma:id" (veja src/lib/clipes.js).
   Aqui montamos a capa e, ao clicar, o player oficial de cada site.
   Até a pessoa clicar em assistir, nenhum site de vídeo é contatado
   (exceto a miniatura do YouTube).

   Expõe:  CLIPE (nome, link, embed, miniatura, lerLink)
           playerDoClipe(ref, titulo, miniatura, aoAbrir) → capa pronta. O play chama aoAbrir()
             (na Comunidade: janela do post com comentários) ou, sem ele, abre só o vídeo
           abrirClipe(ref, titulo) → abre o clipe grande na tela
   ============================================================= */

/** Servidor do Bora Jogar no Discord (o mesmo de src/lib/clipes.js). */
const SERVIDOR_DISCORD = "1044113933700710490";

const CLIPE = {
  partes: (ref) => {
    const i = ref.indexOf(":");
    return [ref.slice(0, i), ref.slice(i + 1)];
  },
  nome: (ref) =>
    ({
      youtube: "YouTube",
      twitch: "Twitch",
      twitchvod: "Twitch",
      medal: "Medal",
      discord: "Discord",
    })[CLIPE.partes(ref)[0]],
  link(ref) {
    const [pl, id] = CLIPE.partes(ref);
    return {
      youtube: `https://www.youtube.com/watch?v=${id}`,
      twitch: `https://clips.twitch.tv/${id}`,
      twitchvod: `https://www.twitch.tv/videos/${id}`,
      medal: `https://medal.tv/clips/${id.split("/")[0]}`,
      discord: `https://discord.com/channels/${SERVIDOR_DISCORD}/${id}`,
    }[pl];
  },
  embed(ref) {
    const [pl, id] = CLIPE.partes(ref);
    const pai = encodeURIComponent(location.hostname); // a Twitch exige o nome do site que mostra o player
    return {
      youtube: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      twitch: `https://clips.twitch.tv/embed?clip=${id}&parent=${pai}&autoplay=true`,
      twitchvod: `https://player.twitch.tv/?video=v${id}&parent=${pai}&autoplay=true`,
      medal: `https://medal.tv/clip/${id}?autoplay=1&muted=0&loop=0`,
    }[pl];
  },
  miniatura(ref) {
    const [pl, id] = CLIPE.partes(ref);
    return pl === "youtube"
      ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
      : null;
  },
  /** Versão simples do leitor de links do servidor, só para a prévia ao publicar. */
  lerLink(texto) {
    try {
      const u = new URL(texto.trim());
      const h = u.hostname.replace(/^(www\.|m\.)/, "");
      const ps = u.pathname.split("/").filter(Boolean);
      if (h === "youtu.be" && /^[\w-]{11}$/.test(ps[0]))
        return "youtube:" + ps[0];
      if (h === "youtube.com") {
        const id =
          ps[0] === "watch"
            ? u.searchParams.get("v")
            : ["shorts", "live"].includes(ps[0])
              ? ps[1]
              : "";
        if (/^[\w-]{11}$/.test(id || "")) return "youtube:" + id;
      }
      if (h === "clips.twitch.tv" && ps[0]) return "twitch:" + ps[0];
      if (h === "twitch.tv" && ps[1] === "clip" && ps[2])
        return "twitch:" + ps[2];
      if (h === "twitch.tv" && ps[0] === "videos" && /^\d+$/.test(ps[1] || ""))
        return "twitchvod:" + ps[1];
      if (
        ["discord.com", "ptb.discord.com", "canary.discord.com"].includes(h)
      ) {
        const ok =
          ps[0] === "channels" &&
          ps[1] === SERVIDOR_DISCORD &&
          /^\d+$/.test(ps[2] || "") &&
          /^\d+$/.test(ps[3] || "");
        return ok ? `discord:${ps[2]}/${ps[3]}` : null;
      }
      if (h === "medal.tv") {
        const i = ps.findIndex((x) => x === "clips" || x === "clip");
        if (i >= 0 && ps[i + 1])
          return "medal:" + ps[i + 1] + (ps[i + 2] ? "/" + ps[i + 2] : "");
      }
    } catch {}
    return null;
  },
};

/** Cria um elemento com classe e texto (texto sempre como texto, nunca HTML). */
function elClipe(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto != null) e.textContent = texto;
  return e;
}

/** Cria a capa clicável. Ao clicar no play: aoAbrir(), se existir, ou o clipe grande numa janela (abrirClipe). */
function playerDoClipe(ref, titulo, miniaturaGuardada, aoAbrir) {
  const [pl] = CLIPE.partes(ref);
  const box = document.createElement("div");
  box.className = "player";
  box.dataset.plataforma = pl.replace("vod", "");
  // capa: a do YouTube a página monta; a do Medal/Twitch vem do servidor
  const mini = miniaturaGuardada || CLIPE.miniatura(ref);
  if (mini) {
    const img = elClipe("img");
    img.src = mini;
    img.alt = "";
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => img.remove(); // se a capa sumir no site de origem, volta o fundo colorido
    box.append(img);
  }
  const selo = elClipe("span", "selo", CLIPE.nome(ref));
  const iconePlay =
    '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

  // O Discord não deixa tocar o vídeo fora do app: o cartão abre a mensagem lá
  if (pl === "discord") {
    const abrir = elClipe("a", "play discord");
    abrir.href = CLIPE.link(ref);
    abrir.target = "_blank";
    abrir.rel = "noopener noreferrer";
    abrir.setAttribute("aria-label", "Ver no Discord: " + titulo);
    abrir.innerHTML = iconePlay;
    box.append(
      abrir,
      elClipe("span", "aviso-discord", "Abre no Discord do Bora Jogar"),
      selo,
    );
    return box;
  }

  const play = elClipe("button", "play");
  play.setAttribute("aria-label", "Assistir " + titulo);
  play.innerHTML = iconePlay;
  play.addEventListener("click", () =>
    aoAbrir ? aoAbrir() : abrirClipe(ref, titulo),
  );
  box.append(play, selo);
  return box;
}

/** Janela grande para assistir o clipe (criada uma vez, reaproveitada). */
function abrirClipe(ref, titulo) {
  let dlg = document.getElementById("dlg-clipe");
  if (!dlg) {
    dlg = elClipe("dialog", "janela-clipe");
    dlg.id = "dlg-clipe";
    dlg.setAttribute("aria-labelledby", "clipe-t");
    dlg.innerHTML =
      '<div class="clipe-topo"><h2 id="clipe-t"></h2><a class="acao" id="clipe-link" target="_blank" rel="noopener noreferrer"></a>' +
      '<button class="fechar" type="button" aria-label="Fechar">✕</button></div><div class="clipe-tela"></div>';
    dlg.querySelector(".fechar").addEventListener("click", () => dlg.close());
    // clicar fora do vídeo também fecha
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    // ao fechar, o player é removido (o vídeo para de tocar)
    dlg.addEventListener(
      "close",
      () => (dlg.querySelector(".clipe-tela").textContent = ""),
    );
    document.body.append(dlg);
  }
  dlg.querySelector("#clipe-t").textContent = titulo;
  const link = dlg.querySelector("#clipe-link");
  const nome = CLIPE.nome(ref);
  link.textContent = (nome === "Twitch" ? "Ver na " : "Ver no ") + nome + " ↗";
  link.href = CLIPE.link(ref);

  const f = elClipe("iframe");
  f.src = CLIPE.embed(ref);
  f.title = titulo;
  f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  const tela = dlg.querySelector(".clipe-tela");
  tela.textContent = "";
  tela.append(f);
  dlg.showModal();
}
