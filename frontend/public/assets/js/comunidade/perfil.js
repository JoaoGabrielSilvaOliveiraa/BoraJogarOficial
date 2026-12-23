/* =============================================================
   COMUNIDADE · PERFIL PÚBLICO E DESTAQUES DA SEMANA
   - Clicar no nome de alguém abre o perfil (endereço #u/123).
   - No topo da lista aparecem os posts mais curtidos da semana.
   Usa as peças do app.js (BJ.comunidade). Tudo que vem de outras
   pessoas entra com textContent, nunca como HTML.
   ============================================================= */
{
  const $ = (id) => document.getElementById(id);
  const { api, el, cartao, E } = BJ.comunidade;
  const dlg = $("dlg-perfil");
  const fmt = (n) => Number(n).toLocaleString("pt-BR");

  // ---------- destaques ----------
  async function carregarDestaques() {
    try {
      const { destaques } = await api("/destaques");
      $("dest-lista").textContent = "";
      destaques.forEach((p) => {
        const c = cartao(p);
        const tipo = { clipe: "🎬 Clipe", mira: "🎯 Mira", ascii: "🎨 ASCII" }[
          p.tipo
        ];
        const n = p.curtidasNaSemana;
        c.prepend(
          el(
            "span",
            "selo-destaque",
            `⭐ ${tipo} da semana · ❤ ${n} ${n === 1 ? "curtida" : "curtidas"} em 7 dias`,
          ),
        );
        c.classList.add("em-destaque");
        $("dest-lista").append(c);
      });
      $("destaques").classList.toggle(
        "hide",
        !destaques.length || E.aba === "mod",
      );
    } catch {
      $("destaques").classList.add("hide");
    }
  }

  // ---------- perfil ----------
  const numero = (valor, rotulo) => {
    const d = el("div", "stat");
    d.append(el("b", "", valor), el("span", "", rotulo));
    return d;
  };

  async function abrirPerfil(id) {
    $("perfil-nome").textContent = "Carregando…";
    $("perfil-desde").textContent = "";
    [
      "perfil-numeros",
      "perfil-selos",
      "perfil-recordes",
      "perfil-posts",
    ].forEach((x) => ($(x).textContent = ""));
    $("perfil-av").src = "/assets/img/logo.webp";
    if (!dlg.open) dlg.showModal();
    let p;
    try {
      ({ perfil: p } = await api("/usuarios/" + id));
    } catch (e) {
      $("perfil-nome").textContent = e.message;
      return;
    }
    $("perfil-av").src = p.avatar || "/assets/img/logo.webp";
    $("perfil-av").referrerPolicy = "no-referrer";
    $("perfil-nome").textContent = p.nome;
    $("perfil-desde").textContent =
      "No Reino desde " +
      new Date(p.desde).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
      });

    $("perfil-numeros").append(
      numero(fmt(p.numeros.publicacoes), "publicações"),
      numero(fmt(p.numeros.curtidas), "curtidas recebidas"),
      numero(fmt(p.numeros.comentarios), "comentários"),
    );

    $("perfil-selos-conta").textContent =
      p.selos.length + " de " + p.todosSelos;
    if (!p.selos.length)
      $("perfil-selos").append(
        el(
          "li",
          "vazio",
          "Nenhum selo ainda. Publique e participe pra ganhar!",
        ),
      );
    p.selos.forEach((s, i) => {
      const li = el("li", "selo");
      li.style.setProperty("--i", i);
      li.title = s.texto;
      li.append(
        el("span", "selo-ic", s.icone),
        el("b", "", s.nome),
        el("small", "", s.texto),
      );
      $("perfil-selos").append(li);
    });

    const rec = p.recordes;
    $("perfil-recordes-box").classList.toggle(
      "hide",
      !rec.reflexo && !rec.mira,
    );
    if (rec.reflexo)
      $("perfil-recordes").append(
        numero(rec.reflexo.valor + " ms", "⚡ reflexo médio"),
      );
    if (rec.mira)
      $("perfil-recordes").append(
        numero(fmt(rec.mira.valor) + " pts", "🎯 teste de mira"),
      );

    p.posts.forEach((post) => $("perfil-posts").append(cartao(post)));
    $("perfil-vazio").classList.toggle("hide", p.posts.length > 0);
  }

  // endereço #u/123 abre o perfil; fechar a janela limpa o endereço
  function seguirEndereco() {
    const m = location.hash.match(/^#u\/([0-9a-fA-F-]{36})$/);
    if (m) abrirPerfil(m[1]);
  }
  dlg.addEventListener("close", () => {
    if (/^#u\//.test(location.hash))
      history.replaceState(null, "", location.pathname + location.search);
  });
  $("perfil-fechar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  addEventListener("hashchange", seguirEndereco);

  // destaques somem na aba de moderação
  document
    .querySelectorAll(".tabs [data-aba]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        $("destaques").classList.toggle(
          "hide",
          b.dataset.aba === "mod" || !$("dest-lista").children.length,
        ),
      ),
    );

  BJ.conta.then(() => {
    carregarDestaques();
    seguirEndereco();
  });
  BJ.comunidade.carregarDestaques = carregarDestaques;
}
