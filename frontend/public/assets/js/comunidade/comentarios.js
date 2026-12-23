/* =============================================================
   COMUNIDADE · POST ABERTO EM TAMANHO GRANDE + COMENTÁRIOS
   Clicar na prévia ou no 💬 de qualquer post (mira, ASCII ou clipe)
   abre esta janela: o conteúdo grande, as ações e os comentários.
   Comentar precisa de login. Quem escreveu, o dono do post e a
   moderação podem apagar um comentário.
   O texto entra na página com textContent (ninguém injeta código).
   ============================================================= */
{
  const $ = (id) => document.getElementById(id);
  const { api, el, quando, precisaLogin, escalaMira, alternarCurtida, E } =
    BJ.comunidade;
  const dlg = $("dlg-coment");
  let atual = null; // { post, botao }

  // ---------- conteúdo em tamanho grande ----------
  function mostrarGrande(p) {
    const box = $("post-grande");
    box.textContent = "";
    box.dataset.tipo = p.tipo;
    if (p.tipo === "mira") {
      const cv = el("canvas", "mira-prev grande");
      cv.width = cv.height = 320;
      cv.setAttribute("aria-label", "Mira " + p.titulo);
      const S = parseCode(p.conteudo);
      if (S) paint(cv, S, escalaMira(S, 320));
      box.append(cv);
    } else if (p.tipo === "ascii") {
      const pre = el("pre", "art grande", p.conteudo);
      pre.dataset.jogo = p.jogo;
      box.append(pre);
    } else if (CLIPE.partes(p.conteudo)[0] === "discord") {
      box.append(playerDoClipe(p.conteudo, p.titulo, p.miniatura)); // o Discord não deixa tocar fora do app
    } else {
      const f = el("iframe");
      f.src = CLIPE.embed(p.conteudo);
      f.title = p.titulo;
      f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      box.append(f);
    }

    // autor, data e ações
    const info = $("post-info");
    info.textContent = "";
    const a = el("a", "autor-link");
    a.href = "#u/" + p.autor.id;
    const av = el("img");
    av.src = p.autor.avatar || "/assets/img/logo.webp";
    av.alt = "";
    av.width = av.height = 28;
    av.referrerPolicy = "no-referrer";
    a.append(av, el("b", "", p.autor.nome));
    a.addEventListener("click", () => dlg.close());
    const autor = el("div", "autor");
    autor.append(a, el("span", "data", "· " + quando(p.criadoEm)));
    const acoes = el("div", "post-acoes");
    const curtir = el("button", "curtir", `❤ ${p.curtidas}`);
    curtir.type = "button";
    curtir.dataset.curtir = p.id;
    curtir.setAttribute("aria-pressed", p.curtiu);
    curtir.setAttribute("aria-label", `Curtir (${p.curtidas})`);
    curtir.addEventListener("click", () => alternarCurtida(p, curtir));
    acoes.append(curtir);
    const copiar = el(
      "button",
      "copy",
      { mira: "Copiar código", ascii: "Copiar", clipe: "Copiar link" }[p.tipo],
    );
    copiar.addEventListener("click", (ev) =>
      BJ.copy(
        {
          mira: p.conteudo,
          ascii: p.conteudo.split("\n").join(" "),
          clipe: CLIPE.link(p.conteudo),
        }[p.tipo],
        ev.currentTarget,
      ),
    );
    acoes.append(copiar);
    if (p.tipo === "mira") {
      const ed = el("a", "acao", "Abrir no editor");
      ed.href =
        "/ferramentas.html?mira=" + encodeURIComponent(p.conteudo) + "#mira";
      acoes.append(ed);
    }
    if (p.tipo === "clipe") {
      const nome = CLIPE.nome(p.conteudo);
      const v = el(
        "a",
        "acao",
        (nome === "Twitch" ? "Ver na " : "Ver no ") + nome + " ↗",
      );
      v.href = CLIPE.link(p.conteudo);
      v.target = "_blank";
      v.rel = "noopener noreferrer";
      acoes.append(v);
    }
    info.append(autor, acoes);
  }

  // ---------- comentários ----------
  function linha(c) {
    const li = el("li", "coment");
    const a = el("a", "autor-link");
    a.href = "#u/" + c.autor.id;
    const av = el("img");
    av.src = c.autor.avatar || "/assets/img/logo.webp";
    av.alt = "";
    av.width = av.height = 28;
    av.loading = "lazy";
    av.referrerPolicy = "no-referrer";
    a.append(av, el("b", "", c.autor.nome));
    a.addEventListener("click", () => dlg.close());
    const topo = el("div", "coment-topo");
    topo.append(a, el("span", "data", quando(c.criadoEm)));
    if (c.podeApagar) {
      const x = el("button", "acao discreto", "Apagar");
      x.addEventListener("click", () => apagar(c, li));
      topo.append(x);
    }
    li.append(topo, el("p", "", c.texto));
    return li;
  }

  function atualizarContagem() {
    const n = $("coment-lista").querySelectorAll(".coment").length;
    atual.post.comentarios = n;
    $("coment-t").textContent = "Comentários (" + n + ")";
    // atualiza o 💬 de todos os cartões desse post (lista, destaques e perfil)
    document
      .querySelectorAll(`.post[data-id="${atual.post.id}"] .comentar`)
      .forEach((b) => {
        b.textContent = "💬 " + n;
        b.setAttribute("aria-label", `Comentários (${n})`);
      });
  }

  async function abrir(post) {
    atual = { post };
    $("coment-post-t").textContent = post.titulo;
    mostrarGrande(post);
    $("coment-t").textContent = "Comentários";
    $("coment-lista").textContent = "";
    $("coment-lista").append(el("li", "vazio", "Carregando…"));
    $("coment-form").classList.toggle("hide", !E.eu);
    $("coment-dica").textContent = E.eu
      ? "Seja gente boa: comentários ofensivos são apagados pela moderação."
      : "Entre na sua conta pra comentar.";
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    try {
      const { comentarios } = await api(`/posts/${post.id}/comentarios`);
      $("coment-lista").textContent = "";
      comentarios.forEach((c) => $("coment-lista").append(linha(c)));
      if (!comentarios.length)
        $("coment-lista").append(
          el("li", "vazio", "Nenhum comentário ainda. Comece a conversa! 🐉"),
        );
      atualizarContagem();
    } catch (e) {
      $("coment-lista").textContent = "";
      $("coment-lista").append(el("li", "vazio", e.message));
    }
  }

  async function apagar(c, li) {
    if (!confirm("Apagar esse comentário?")) return;
    try {
      await api("/comentarios/" + c.id, { metodo: "DELETE" });
      li.remove();
      atualizarContagem();
    } catch (e) {
      BJ.toast(e.message, 2500);
    }
  }

  $("coment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (precisaLogin()) return;
    const campo = $("coment-texto");
    const texto = campo.value.trim();
    if (!texto) return;
    const botao = $("coment-form").querySelector("button");
    botao.disabled = true;
    try {
      const { comentario } = await api(`/posts/${atual.post.id}/comentarios`, {
        metodo: "POST",
        corpo: { texto },
      });
      $("coment-lista").querySelector(".vazio")?.remove();
      $("coment-lista").append(linha(comentario));
      campo.value = "";
      atualizarContagem();
      BJ.sfx("pop");
      $("coment-lista").lastElementChild.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    } catch (err) {
      BJ.toast(err.message, 2500);
    } finally {
      botao.disabled = false;
    }
  });
  $("coment-fechar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  // ao fechar, o vídeo para de tocar
  dlg.addEventListener("close", () => ($("post-grande").textContent = ""));

  BJ.comunidade.abrirComentarios = abrir;
}
