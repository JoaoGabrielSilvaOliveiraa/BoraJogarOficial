/* =============================================================
   COMUNIDADE
   Lista, publicação, curtidas, denúncias, moderação e "Minha conta".
   Perfis e destaques ficam em comunidade/perfil.js; comentários em
   comunidade/comentarios.js. As peças comuns ficam em BJ.comunidade.
   Conversa com o servidor pelos endereços /api/... (src/ no projeto).
   Usa o núcleo da mira (compartilhado/mira-nucleo.js) para desenhar as prévias
   e comunidade/clipes.js para os players de vídeo.

   Segurança: tudo que vem de outras pessoas entra na página com
   textContent, nunca como HTML. Assim ninguém injeta código.
   ============================================================= */
{
  const $ = (id) => document.getElementById(id);
  const LARGURA = { valorant: 26, lol: 25 };
  const LINHAS = { valorant: 20, lol: 7 };

  /** Estado da página */
  const E = {
    eu: null,
    aba: "mira",
    ordem: "novos",
    jogo: "",
    pagina: 0,
    carregando: false,
  };

  // ---------- conversa com o servidor ----------
  async function api(caminho, { metodo = "GET", corpo } = {}) {
    let r;
    try {
      r = await BJ.fetch("/api" + caminho, {
        method: metodo,
        headers: corpo ? { "content-type": "application/json" } : {},
        body: corpo ? JSON.stringify(corpo) : undefined,
        credentials: "same-origin",
      });
    } catch {
      throw new Error("Sem conexão com o servidor. Confira sua internet.");
    }
    let dados = {};
    try {
      dados = await r.json();
    } catch {
      throw Object.assign(new Error("A Comunidade está fora do ar agora."), {
        offline: true,
      });
    }
    if (!r.ok)
      throw Object.assign(
        new Error(dados.message || dados.erro || "Algo deu errado."),
        { status: r.status },
      );
    return dados;
  }

  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };

  /** "há 5 min", "há 2 dias"... */
  function quando(ms) {
    const s = Math.max(1, (Date.now() - ms) / 1000);
    const passos = [
      [60, "s", 1],
      [3600, "min", 60],
      [86400, "h", 3600],
      [2592000, "d", 86400],
    ];
    for (const [lim, un, div] of passos)
      if (s < lim) return `há ${Math.floor(s / div)} ${un}`;
    return new Date(ms).toLocaleDateString("pt-BR");
  }

  /** Mira cabe no quadradinho? Miras grandes são desenhadas menores. */
  const escalaMira = (S, tamanho) =>
    (S.ol > 8 || S.oo > 20 || S.il > 10 ? 1 : 2) * (tamanho / 56);

  // ---------- conta ----------
  async function carregarConta() {
    E.eu = (await BJ.conta) ?? null;
    $("conta-off").classList.toggle("hide", !!E.eu);
    $("conta-on").classList.toggle("hide", !E.eu);
    $("aba-mod").classList.toggle("hide", !(E.eu && E.eu.papel !== "membro"));
    if (E.eu) {
      $("eu-av").src = E.eu.avatar || "/assets/img/logo.webp";
      $("eu-nome").textContent = E.eu.nome;
      const papel = { admin: "Arcano · ADM", mod: "Guardião · MOD" }[
        E.eu.papel
      ];
      $("eu-papel").textContent = papel || "";
      $("eu-papel").classList.toggle("hide", !papel);
    }
  }

  // ---------- lista ----------
  function mostrarAviso(t) {
    $("aviso").textContent = t;
    $("aviso").classList.toggle("hide", !t);
  }

  let searchVersion = 0;
  async function carregar(reiniciar = true) {
    if (E.carregando && !reiniciar) return;
    const version = ++searchVersion;
    E.carregando = true;
    if (reiniciar) {
      E.pagina = 0;
      $("lista").textContent = "";
    }
    $("b-mais").classList.add("hide");
    try {
      let posts, temMais;
      if (E.aba === "mod") {
        ({ posts } = await api("/mod/denuncias"));
        temMais = false;
      } else {
        const q = new URLSearchParams({
          tipo: E.aba,
          ordem: E.ordem,
          pagina: E.pagina,
        });
        if (E.aba === "ascii" && E.jogo) q.set("jogo", E.jogo);
        ({ posts, temMais } = await api("/posts?" + q));
      }
      if (version !== searchVersion) return;
      posts.forEach((p) => $("lista").append(cartao(p)));
      $("vazio").classList.toggle("hide", $("lista").children.length > 0);
      $("b-mais").classList.toggle("hide", !temMais);
      mostrarAviso("");
    } catch (e) {
      if (version === searchVersion) mostrarAviso(e.message);
    } finally {
      if (version === searchVersion) E.carregando = false;
    }
  }

  /** Monta o cartão de uma publicação. */
  function cartao(p) {
    const c = el("article", "post glass");
    c.dataset.id = p.id;

    // prévia
    if (p.tipo === "mira") {
      const cv = el("canvas", "mira-prev");
      cv.width = cv.height = 140;
      const S = parseCode(p.conteudo);
      if (S) paint(cv, S, escalaMira(S, 140));
      c.append(ampliavel(cv, p));
    } else if (p.tipo === "clipe") {
      // o play abre a janela do post (vídeo grande + curtidas + comentários); na moderação, só o vídeo
      c.append(
        playerDoClipe(
          p.conteudo,
          p.titulo,
          p.miniatura,
          E.aba === "mod" ? null : () => abrirGrande(p, c),
        ),
      );
    } else {
      const pre = el("pre", "art", p.conteudo);
      pre.dataset.jogo = p.jogo;
      c.append(ampliavel(pre, p));
    }

    // título e autor
    const cab = el("div", "post-cab");
    const titulo = el("h3", "", p.titulo);
    if (E.aba !== "mod") {
      // o título também abre a janela grande
      const t = el("button", "titulo-link", p.titulo);
      t.type = "button";
      t.addEventListener("click", () => abrirGrande(p, c));
      titulo.textContent = "";
      titulo.append(t);
    }
    cab.append(titulo);
    if (p.jogo)
      cab.append(el("span", "tag-jogo", p.jogo === "lol" ? "LoL" : "Valorant"));
    const autor = el("div", "autor");
    const av = el("img");
    av.src = p.autor.avatar || "/assets/img/logo.webp";
    av.alt = "";
    av.width = av.height = 24;
    av.loading = "lazy";
    av.referrerPolicy = "no-referrer";
    // nome e foto levam ao perfil público (comunidade/perfil.js)
    const linkPerfil = el("a", "autor-link");
    linkPerfil.href = "#u/" + p.autor.id;
    linkPerfil.title = "Ver perfil de " + p.autor.nome;
    linkPerfil.append(av, el("span", "", p.autor.nome));
    autor.append(linkPerfil, el("span", "data", "· " + quando(p.criadoEm)));
    c.append(cab, autor);

    if (p.denuncias) {
      const d = el(
        "p",
        "den",
        `⚠ ${p.denuncias} denúncia(s): ${p.motivos.join(", ")}${p.oculto ? " · escondido" : ""}`,
      );
      c.append(d);
    }

    // ações
    const ac = el("div", "post-acoes");
    const curtir = el("button", "curtir", `❤ ${p.curtidas}`);
    curtir.dataset.curtir = p.id;
    curtir.setAttribute("aria-pressed", p.curtiu);
    curtir.setAttribute("aria-label", `Curtir (${p.curtidas})`);
    curtir.addEventListener("click", () => alternarCurtida(p, curtir));

    const copiar = el(
      "button",
      "copy",
      { mira: "Copiar código", ascii: "Copiar", clipe: "Copiar link" }[p.tipo],
    );
    const paraCopiar = {
      mira: p.conteudo,
      ascii: p.conteudo.split("\n").join(" "), // no chat, as linhas vão separadas por espaço
      clipe: CLIPE.link(p.conteudo),
    }[p.tipo];
    copiar.addEventListener("click", (ev) => {
      BJ.copy(paraCopiar, ev.currentTarget);
      BJ.sfx("pop");
    });
    ac.append(curtir, copiar);
    if (E.aba !== "mod") {
      // abre o post em tamanho grande com os comentários (comunidade/comentarios.js)
      const com = el("button", "comentar", `💬 ${p.comentarios || 0}`);
      com.setAttribute("aria-label", `Comentários (${p.comentarios || 0})`);
      com.addEventListener("click", () => abrirGrande(p));
      ac.append(com);
    }

    if (p.tipo === "clipe") {
      const nome = CLIPE.nome(p.conteudo);
      const abrir = el(
        "a",
        "acao",
        (nome === "Twitch" ? "Ver na " : "Ver no ") + nome + " ↗",
      );
      abrir.href = CLIPE.link(p.conteudo);
      abrir.target = "_blank";
      abrir.rel = "noopener noreferrer";
      ac.append(abrir);
    }
    if (p.tipo === "mira") {
      const abrir = el("a", "acao", "Abrir no editor");
      abrir.href =
        "/ferramentas.html?mira=" + encodeURIComponent(p.conteudo) + "#mira";
      ac.append(abrir);
    }

    // menu: apagar / denunciar / moderação
    const dono = E.eu && E.eu.id === p.autor.id;
    const mod = E.eu && E.eu.papel !== "membro";
    if (E.aba === "mod") {
      ac.append(
        botao("Liberar", "acao", () => moderar(p, "liberar")),
        botao("Apagar", "acao perigo", () => apagar(p, c)),
        botao("Banir autor", "acao perigo", () => moderar(p, "banir")),
      );
    } else if (dono || mod) {
      ac.append(botao("Apagar", "acao perigo", () => apagar(p, c)));
    }
    // Denunciar aparece para todos (menos no próprio post); sem login, pede para entrar
    if (!dono && E.aba !== "mod")
      ac.append(botao("🚩 Denunciar", "acao discreto", () => denunciar(p)));
    c.append(ac);
    return c;
  }

  /** Abre o post em tamanho grande, com curtir e comentários (comunidade/comentarios.js). */
  const abrirGrande = (p) => BJ.comunidade.abrirComentarios(p);

  /** Prévia clicável: abre o post grande com os comentários. */
  function ampliavel(previa, p) {
    if (E.aba === "mod") return previa;
    const b = el("button", "ampliar");
    b.type = "button";
    b.setAttribute("aria-label", "Abrir " + p.titulo + " em tamanho grande");
    b.append(previa, el("span", "ampliar-ic", "⤢"));
    b.addEventListener("click", () => abrirGrande(p));
    return b;
  }

  const botao = (texto, classe, fn) => {
    const b = el("button", classe, texto);
    b.addEventListener("click", fn);
    return b;
  };

  function precisaLogin() {
    if (E.eu) return false;
    BJ.toast("Entre na sua conta para isso 😉", 2500);
    $("entrar").focus();
    return true;
  }

  async function alternarCurtida(p, b) {
    if (precisaLogin()) return;
    try {
      const r = await api(`/posts/${p.id}/curtir`, { metodo: "POST" });
      p.curtidas = r.curtidas;
      p.curtiu = r.curtiu;
      // atualiza todos os botões desse post (lista, destaques, perfil e janela grande)
      document.querySelectorAll(`[data-curtir="${p.id}"]`).forEach((x) => {
        x.textContent = `❤ ${r.curtidas}`;
        x.setAttribute("aria-pressed", r.curtiu);
        x.setAttribute("aria-label", `Curtir (${r.curtidas})`);
      });
      if (r.curtiu) {
        BJ.sfx("coin");
        const q = b.getBoundingClientRect();
        BJ.burst(
          18,
          ["#ff5a7a", "#ffb3c1", "#f2c14e"],
          q.left + q.width / 2,
          q.top,
        );
      }
    } catch (e) {
      BJ.toast(e.message, 2500);
    }
  }

  async function apagar(p, cartaoEl) {
    if (!confirm(`Apagar "${p.titulo}" para sempre?`)) return;
    try {
      await api(`/posts/${p.id}`, { metodo: "DELETE" });
      cartaoEl.remove();
      BJ.toast("Publicação apagada.", 2000);
      $("vazio").classList.toggle("hide", $("lista").children.length > 0);
    } catch (e) {
      BJ.toast(e.message, 2500);
    }
  }

  function denunciar(p) {
    if (precisaLogin()) return;
    const dlg = $("dlg-denunciar");
    $("f-denunciar").reset();
    dlg.onclose = async () => {
      if (dlg.returnValue !== "enviar") return;
      const motivo = new FormData($("f-denunciar")).get("motivo");
      if (!motivo) return BJ.toast("Escolha um motivo.", 2000);
      try {
        await api(`/posts/${p.id}/denunciar`, {
          metodo: "POST",
          corpo: { motivo },
        });
        BJ.toast("Denúncia enviada. Obrigado por ajudar! 🛡️", 3000);
      } catch (e) {
        BJ.toast(e.message, 2500);
      }
    };
    dlg.showModal();
  }

  async function moderar(p, acao) {
    try {
      if (acao === "liberar") {
        await api(`/mod/posts/${p.id}/liberar`, { metodo: "POST" });
        BJ.toast("Liberado: voltou a aparecer.", 2000);
      } else {
        const motivo = prompt(
          `Banir ${p.autor.nome}? A conta será bloqueada. O painel permite reverter o bloqueio. Motivo:`,
        );
        if (motivo === null) return;
        await api(`/mod/usuarios/${p.autor.id}/banir`, {
          metodo: "POST",
          corpo: { motivo },
        });
        BJ.toast(`${p.autor.nome} foi banido(a).`, 2500);
      }
      carregar();
    } catch (e) {
      BJ.toast(e.message, 2500);
    }
  }

  // ---------- publicar ----------
  const P = { tipo: "mira" };

  function trocarTipo(t) {
    P.tipo = t;
    document
      .querySelectorAll("#pub-tipo button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    $("pub-mira").classList.toggle("hide", t !== "mira");
    $("pub-ascii").classList.toggle("hide", t !== "ascii");
    $("pub-clipe").classList.toggle("hide", t !== "clipe");
    $("pub-titulo").placeholder = {
      mira: "Ex.: Mira do clutch",
      ascii: "Ex.: GG do dragão",
      clipe: "Ex.: Ace de Sheriff no Bind",
    }[t];
    $("pub-erro").classList.add("hide");
    previa();
  }

  /** Linhas do desenho já completadas até a largura do chat. */
  function linhasDoDesenho() {
    const jogo = $("pub-jogo").value;
    const W = LARGURA[jogo];
    const fill = $("pub-preencher").value;
    let ls = $("pub-desenho").value.replace(/\r/g, "").split("\n");
    while (ls.length && !ls[0].trim()) ls.shift();
    while (ls.length && !ls[ls.length - 1].trim()) ls.pop();
    return ls.map((l) => {
      const c = [...l.replace(/\s+$/, "")];
      if (c.length >= W) return c.join("");
      const falta = W - c.length;
      const esq = Math.floor(falta / 2);
      return fill.repeat(esq) + c.join("") + fill.repeat(falta - esq); // centraliza
    });
  }

  function previa() {
    if (P.tipo === "clipe") {
      const ref = CLIPE.lerLink($("pub-link").value);
      const box = $("pub-clipe-prev");
      if (box.dataset.ref === (ref || "")) return;
      box.dataset.ref = ref || "";
      box.textContent = "";
      if (ref) box.append(playerDoClipe(ref, "Prévia"));
      else if ($("pub-link").value.trim())
        box.append(el("p", "hint", "⚠ Link não reconhecido."));
      return;
    }
    if (P.tipo === "mira") {
      const cv = $("pub-prev");
      const S = parseCode($("pub-codigo").value.trim());
      cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
      if (S) paint(cv, S, escalaMira(S, 160));
      return;
    }
    const jogo = $("pub-jogo").value;
    const ls = linhasDoDesenho();
    const W = LARGURA[jogo];
    const largas = ls.filter((l) => [...l].length > W).length;
    $("pub-arte").textContent = ls.join("\n");
    $("pub-arte").dataset.jogo = jogo;
    let t = `${ls.length} de ${LINHAS[jogo]} linhas · ${W} colunas por linha`;
    if (largas) t += ` · ⚠ ${largas} linha(s) passaram de ${W} caracteres`;
    if (ls.length > LINHAS[jogo]) t += " · ⚠ linhas demais";
    $("pub-contagem").textContent = t;
  }

  async function enviar() {
    const corpo = { tipo: P.tipo, titulo: $("pub-titulo").value };
    if (P.tipo === "mira") corpo.conteudo = $("pub-codigo").value.trim();
    else if (P.tipo === "clipe") corpo.conteudo = $("pub-link").value.trim();
    else {
      corpo.jogo = $("pub-jogo").value;
      corpo.conteudo = linhasDoDesenho().join("\n");
    }
    const b = $("pub-enviar");
    b.disabled = true;
    try {
      const { post } = await api("/posts", { metodo: "POST", corpo });
      $("dlg-publicar").close();
      $("f-publicar").reset();
      BJ.toast("🎉 Publicado!", 2500);
      BJ.sfx("ace");
      BJ.burst(90);
      if (E.aba !== post.tipo) mudarAba(post.tipo);
      else if (E.ordem === "novos") {
        $("lista").prepend(cartao(post));
        $("vazio").classList.add("hide");
      }
    } catch (e) {
      $("pub-erro").textContent = e.message;
      $("pub-erro").classList.remove("hide");
    } finally {
      b.disabled = false;
    }
  }

  // ---------- abas e filtros ----------
  function mudarAba(aba) {
    E.aba = aba;
    document
      .querySelectorAll(".tabs [data-aba]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.aba === aba));
    $("f-jogo").classList.toggle("hide", aba !== "ascii");
    $("filtros").classList.toggle("hide", aba === "mod");
    carregar();
  }

  function chips(id, chave) {
    $(id).addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      $(id)
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      E[chave] = b.dataset.v;
      carregar();
    });
  }

  // peças compartilhadas com perfil.js e comentarios.js
  BJ.comunidade = {
    E,
    api,
    el,
    cartao,
    quando,
    precisaLogin,
    carregar,
    escalaMira,
    alternarCurtida,
  };

  // ---------- ligar tudo ----------
  document
    .querySelectorAll(".tabs [data-aba]")
    .forEach((b) => b.addEventListener("click", () => mudarAba(b.dataset.aba)));
  chips("f-ordem", "ordem");
  chips("f-jogo", "jogo");
  $("b-mais").addEventListener("click", () => {
    E.pagina++;
    carregar(false);
  });

  $("b-publicar").addEventListener("click", () => {
    $("pub-erro").classList.add("hide");
    $("pub-clipe-prev").textContent = "";
    $("pub-clipe-prev").dataset.ref = "";
    trocarTipo(["ascii", "clipe"].includes(E.aba) ? E.aba : "mira");
    $("dlg-publicar").showModal();
  });
  document
    .querySelectorAll("#pub-tipo button")
    .forEach((b) => b.addEventListener("click", () => trocarTipo(b.dataset.v)));
  [
    "pub-codigo",
    "pub-desenho",
    "pub-jogo",
    "pub-preencher",
    "pub-link",
  ].forEach((id) => $(id).addEventListener("input", previa));
  $("pub-enviar").addEventListener("click", enviar);

  $("b-conta").addEventListener("click", () => $("dlg-conta").showModal());
  $("b-perfil").addEventListener(
    "click",
    () => (location.hash = "#u/" + E.eu.id),
  );
  $("b-sair").addEventListener("click", async () => {
    try {
      await api("/auth/logout", { metodo: "POST" });
      location.replace("/");
    } catch (e) {
      $("delete-error").textContent = e.message;
      $("delete-error").parentElement.open = true;
    }
  });
  $("b-apagar-conta").addEventListener("click", async () => {
    const ok = prompt(
      "Isso apaga sua conta e TODAS as suas publicações para sempre. Digite APAGAR para confirmar:",
    );
    if (ok !== "APAGAR") return;
    try {
      await api("/conta", {
        metodo: "DELETE",
        corpo: { password: $("delete-password").value, confirmation: ok },
      });
      location.replace("/");
    } catch (e) {
      $("delete-error").textContent = e.message;
    }
  });
  $("dlg-conta").addEventListener("close", () => {
    $("delete-password").value = "";
    $("delete-error").textContent = "";
  });

  // Abre direto numa aba pelo endereço: /comunidade/#clipes, #ascii, #mira, #moderacao ou #conta
  const ABA_DO_ENDERECO = {
    "#mira": "mira",
    "#ascii": "ascii",
    "#clipes": "clipe",
    "#moderacao": "mod",
  };
  function seguirEndereco() {
    const aba = ABA_DO_ENDERECO[location.hash];
    if (aba === "mod" && !(E.eu && E.eu.papel !== "membro")) {
      carregar();
      return;
    } // aba só da moderação
    if (aba && aba !== E.aba) mudarAba(aba);
    if (location.hash === "#conta" && E.eu && !$("dlg-conta").open)
      $("dlg-conta").showModal();
  }
  addEventListener("hashchange", seguirEndereco);
  carregarConta().then(() => {
    if (
      ABA_DO_ENDERECO[location.hash] &&
      ABA_DO_ENDERECO[location.hash] !== E.aba
    )
      seguirEndereco();
    else {
      carregar();
      seguirEndereco();
    }
  });
}
