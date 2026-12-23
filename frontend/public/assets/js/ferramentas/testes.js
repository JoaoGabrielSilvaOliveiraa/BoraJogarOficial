/* =============================================================
   FERRAMENTAS · TESTE DE REFLEXO E TESTE DE MIRA (com ranking)
   Reflexo: 5 rodadas. A tela fica verde depois de uma espera e
   você clica o mais rápido possível. Vale a média.
   Mira: 30 alvos aparecem um por vez. Pontos = rapidez × precisão.
   Com login, o resultado vai pro ranking (o servidor confere a partida).
   As regras ficam em testes-regras.js (iguais às do servidor).
   ============================================================= */
{
  const q = (id) => document.getElementById("t-" + id);
  const R = BJ.testesRegras;
  const area = q("area");
  let modo = "reflexo";
  let jogo = null; // partida em andamento
  let eu = null;
  BJ.conta.then((u) => {
    eu = u || null;
    q("login").hidden = !!eu || u === undefined;
  });
  q("login").href = "/entrar.html?volta=reflexo";

  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
  const tela = (classe, html) => {
    area.className = "t-area " + classe;
    area.innerHTML = html;
  };
  const inicio = () => {
    jogo = null;
    if (modo === "reflexo")
      tela(
        "pronto",
        '<div class="t-msg"><span class="t-ic">⚡</span><b>Teste de reflexo</b><p>Clique quando a tela ficar <em class="verde">verde</em>. São 5 rodadas.</p><button class="btn gold" type="button" data-acao="comecar">Começar</button></div>',
      );
    else
      tela(
        "pronto",
        '<div class="t-msg"><span class="t-ic">🎯</span><b>Teste de mira</b><p>Acerte os 30 alvos o mais rápido que conseguir. Errar o clique tira pontos.</p><button class="btn gold" type="button" data-acao="comecar">Começar</button></div>',
      );
  };

  // abre a partida no servidor (com login) ou joga só pra treinar
  async function abrirPartida() {
    if (!eu)
      return {
        partida: null,
        semente: crypto.getRandomValues(new Uint32Array(1))[0],
      };
    try {
      const r = await BJ.fetch("/api/testes/" + modo + "/iniciar", {
        method: "POST",
        credentials: "same-origin",
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || d.erro);
      return d;
    } catch (e) {
      BJ.toast((e.message || "Sem conexão") + " Jogando sem ranking.", 3000);
      return {
        partida: null,
        semente: crypto.getRandomValues(new Uint32Array(1))[0],
      };
    }
  }

  // ---------- reflexo ----------
  async function comecarReflexo() {
    tela("espera", '<div class="t-msg"><b>Preparando…</b></div>');
    const p = await abrirPartida();
    jogo = {
      modo: "reflexo",
      ...p,
      esperas: p.esperas ?? R.esperasDoReflexo(p.semente),
      rodada: 0,
      tempos: [],
    };
    rodada();
  }
  function rodada() {
    const g = jogo;
    g.estado = "espera";
    tela(
      "espera",
      `<div class="t-msg"><span class="t-rod">Rodada ${g.rodada + 1} de ${R.REGRAS.reflexo.rodadas}</span><b>Espere o verde…</b></div>`,
    );
    g.timer = setTimeout(() => {
      if (jogo !== g) return;
      g.estado = "agora";
      tela("agora", '<div class="t-msg"><b>CLIQUE!</b></div>');
      // marca a hora em que o verde realmente apareceu na tela
      requestAnimationFrame(() => (g.t0 = performance.now()));
    }, g.esperas[g.rodada]);
  }
  function cliqueReflexo(e) {
    const g = jogo;
    if (g.estado === "espera") {
      clearTimeout(g.timer);
      BJ.sfx("sad");
      g.estado = "erro";
      tela(
        "erro",
        '<div class="t-msg"><span class="t-ic">✋</span><b>Cedo demais!</b><p>Clique pra repetir essa rodada.</p></div>',
      );
      return;
    }
    if (g.estado === "erro") return rodada();
    if (g.estado !== "agora" || !g.t0) return;
    const t = Math.max(0, e.timeStamp - g.t0);
    const { tempoMin, tempoMax, rodadas } = R.REGRAS.reflexo;
    if (t < tempoMin || t > tempoMax) {
      g.estado = "erro";
      tela(
        "erro",
        `<div class="t-msg"><span class="t-ic">${t < tempoMin ? "🤔" : "🐢"}</span><b>${t < tempoMin ? "Chutou antes de ver" : "Demorou demais"}</b><p>Essa não conta. Clique pra repetir.</p></div>`,
      );
      return;
    }
    g.tempos.push(Math.round(t));
    g.rodada++;
    BJ.sfx("pop");
    if (g.rodada >= rodadas) return fim();
    g.estado = "parcial";
    tela(
      "parcial",
      `<div class="t-msg"><span class="t-big">${fmt(t)} ms</span><p>Clique pra próxima rodada.</p></div>`,
    );
  }

  // ---------- mira ----------
  async function comecarMira() {
    tela("espera", '<div class="t-msg"><b>Preparando…</b></div>');
    const p = await abrirPartida();
    const g = (jogo = {
      modo: "mira",
      ...p,
      alvos: p.alvos ?? R.alvosDaMira(p.semente),
      i: 0,
      tempos: [],
      cliques: 0,
    });
    for (const n of [3, 2, 1]) {
      if (jogo !== g) return;
      tela(
        "contagem",
        `<div class="t-msg"><span class="t-big">${n}</span></div>`,
      );
      BJ.sfx("beep");
      await new Promise((r) => setTimeout(r, 650));
    }
    if (jogo !== g) return;
    tela(
      "mira",
      '<div class="t-hud"><span id="t-cont"></span><span id="t-rel"></span></div><button type="button" class="t-alvo" aria-label="Alvo"></button>',
    );
    g.inicio = performance.now();
    proximoAlvo();
    const rel = () => {
      if (jogo !== g || g.estado === "fim") return;
      const r = document.getElementById("t-rel");
      if (r)
        r.textContent =
          ((performance.now() - g.inicio) / 1000).toFixed(1) + " s";
      requestAnimationFrame(rel);
    };
    rel();
  }
  function proximoAlvo() {
    const g = jogo;
    const a = g.alvos[g.i];
    const el = area.querySelector(".t-alvo");
    el.style.left = a.x * 100 + "%";
    el.style.top = a.y * 100 + "%";
    el.classList.remove("on");
    void el.offsetWidth;
    el.classList.add("on");
    document.getElementById("t-cont").textContent =
      g.i + 1 + " / " + R.REGRAS.mira.alvos;
    g.t0 = null;
    requestAnimationFrame(() => (g.t0 = performance.now()));
  }
  function cliqueMira(e) {
    const g = jogo;
    if (!g.t0) return;
    g.cliques++;
    const el = area.querySelector(".t-alvo");
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) > r.width / 2) {
      // errou: marca onde clicou
      const x = document.createElement("i");
      x.className = "t-erro";
      const ar = area.getBoundingClientRect();
      x.style.left = e.clientX - ar.left + "px";
      x.style.top = e.clientY - ar.top + "px";
      area.append(x);
      setTimeout(() => x.remove(), 500);
      return;
    }
    const { tempoMin, tempoMax, alvos } = R.REGRAS.mira;
    g.tempos.push(
      Math.round(Math.min(tempoMax, Math.max(tempoMin, e.timeStamp - g.t0))),
    );
    BJ.sfx("pop");
    BJ.burst(10, ["#f2c14e", "#fff3cf"], e.clientX, e.clientY);
    g.i++;
    if (g.i >= alvos) return fim();
    proximoAlvo();
  }

  // ---------- fim e ranking ----------
  async function fim() {
    const g = jogo;
    g.estado = "fim";
    let principal, linha;
    if (g.modo === "reflexo") {
      const media = g.tempos.reduce((a, b) => a + b, 0) / g.tempos.length;
      principal = fmt(media) + " ms";
      linha = "Rodadas: " + g.tempos.map((t) => t + " ms").join(" · ");
    } else {
      const total = g.tempos.reduce((a, b) => a + b, 0);
      const media = Math.round(total / g.tempos.length);
      const precisao = R.REGRAS.mira.alvos / g.cliques;
      principal = fmt(R.pontosDaMira(media, precisao)) + " pontos";
      linha = `Tempo médio por alvo: ${media} ms · Precisão: ${(precisao * 100).toFixed(1).replace(".", ",")}%`;
    }
    tela(
      "fim",
      `<div class="t-msg"><span class="t-ic">🏁</span><span class="t-big">${principal}</span><p>${linha}</p><p class="t-status"></p><button class="btn gold" type="button" data-acao="comecar">Jogar de novo</button></div>`,
    );
    const st = area.querySelector(".t-status");
    if (!g.partida) {
      st.textContent = eu
        ? "Essa partida foi só de treino."
        : "Entre na sua conta pra salvar no ranking.";
      return;
    }
    st.textContent = "Salvando no ranking…";
    try {
      const corpo =
        g.modo === "reflexo"
          ? { tempos: g.tempos }
          : { tempos: g.tempos, cliques: g.cliques };
      const r = await BJ.fetch("/api/testes/" + g.partida + "/enviar", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(corpo),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || d.erro);
      if (d.recorde) {
        st.textContent = "🏆 Novo recorde pessoal!";
        BJ.sfx("fanfare");
        BJ.burst(120);
      } else
        st.textContent =
          "Seu recorde continua: " +
          (g.modo === "reflexo" ? d.anterior + " ms" : d.anterior + " pontos");
      carregarRanking();
    } catch (e) {
      st.textContent = e.message || "Não deu pra salvar agora.";
    }
  }

  async function carregarRanking() {
    const lista = q("rk");
    try {
      const r = await BJ.fetch("/api/testes/" + modo + "/ranking", {
        credentials: "same-origin",
      });
      if (!r.ok) throw 0;
      const d = await r.json();
      lista.textContent = "";
      if (!d.ranking.length) {
        const li = document.createElement("li");
        li.className = "vazio";
        li.textContent = "Ninguém no ranking ainda. Seja o primeiro!";
        lista.append(li);
      }
      d.ranking.forEach((x, i) => {
        const li = document.createElement("li");
        if (eu && x.usuario.id === eu.id) li.className = "eu";
        const pos = document.createElement("span");
        pos.className = "pos";
        pos.textContent = ["🥇", "🥈", "🥉"][i] || i + 1 + "º";
        const a = document.createElement("a");
        a.href = "/comunidade.html#u/" + x.usuario.id;
        if (x.usuario.avatar) {
          const img = document.createElement("img");
          img.src = x.usuario.avatar;
          img.alt = "";
          img.loading = "lazy";
          img.referrerPolicy = "no-referrer";
          a.append(img);
        }
        a.append(document.createTextNode(x.usuario.nome));
        const v = document.createElement("b");
        v.textContent =
          modo === "reflexo" ? x.valor + " ms" : fmt(x.valor) + " pts";
        if (modo === "mira")
          v.title = `${x.detalhe.media} ms por alvo · ${x.detalhe.precisao}% de precisão`;
        li.append(pos, a, v);
        if (eu && eu.papel !== "membro") {
          const erase = document.createElement("button");
          erase.type = "button";
          erase.textContent = "×";
          erase.title = "Excluir recorde de " + x.usuario.nome;
          erase.onclick = async () => {
            if (!confirm("Excluir esse recorde de " + x.usuario.nome + "?"))
              return;
            const res = await BJ.fetch(
              "/api/mod/recordes/" + x.usuario.id + "/apagar",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ modo }),
              },
            );
            if (res.ok) carregarRanking();
            else BJ.toast("Não foi possível apagar o recorde.");
          };
          li.append(erase);
        }
        lista.append(li);
      });
      q("meu").textContent = d.meu
        ? "Você está em " +
          d.meu.posicao +
          "º lugar com " +
          (modo === "reflexo"
            ? d.meu.valor + " ms"
            : fmt(d.meu.valor) + " pontos") +
          "."
        : "";
    } catch {
      lista.innerHTML = '<li class="vazio">Ranking fora do ar agora.</li>';
    }
  }

  area.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    if (e.target.closest("[data-acao=comecar]")) {
      e.preventDefault();
      return modo === "reflexo" ? comecarReflexo() : comecarMira();
    }
    if (!jogo || jogo.estado === "fim") return;
    e.preventDefault();
    if (jogo.modo === "reflexo") {
      if (jogo.estado === "parcial") return rodada();
      cliqueReflexo(e);
    } else cliqueMira(e);
  });
  // teclado: Enter/Espaço no botão Começar
  area.addEventListener("click", (e) => {
    if (e.detail === 0 && e.target.closest("[data-acao=comecar]"))
      modo === "reflexo" ? comecarReflexo() : comecarMira();
  });
  area.addEventListener("contextmenu", (e) => e.preventDefault());

  document.querySelectorAll("#t-modos button").forEach((b) =>
    b.addEventListener("click", () => {
      if (jogo && jogo.timer) clearTimeout(jogo.timer);
      modo = b.dataset.modo;
      document
        .querySelectorAll("#t-modos button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      q("rk-titulo").textContent =
        modo === "reflexo" ? "Ranking de reflexo" : "Ranking de mira";
      q("rk-dica").textContent =
        modo === "reflexo"
          ? "Menor média ganha."
          : "Pontos = 100.000 × precisão ÷ tempo médio por alvo (ms).";
      inicio();
      carregarRanking();
    }),
  );
  inicio();
  carregarRanking();
}
