/* =============================================================
   FERRAMENTAS · FOV E ZOOM
   1) Mostra o FOV real (horizontal e vertical) de cada jogo na sua tela
      e o valor pra ter a mesma visão em outro jogo.
   2) Calcula o multiplicador de sensibilidade pro zoom (scope/ADS).
   Contas exatas de geometria: tan(H/2) = tan(V/2) × proporção da tela.
   Como cada jogo mede o FOV (conferido em dezembro de 2026):
   - CS2: 90° horizontais medidos em 4:3 (fixo). Telas mais largas abrem dos lados.
   - Valorant: 103° horizontais fixos em qualquer tela.
   - Overwatch 2: 80 a 103, horizontal medido em 16:9.
   - Rainbow Six Siege (60 a 90) e Minecraft (30 a 110): vertical.
   O Apex ficou de fora de propósito: o valor do jogo não é um ângulo exato.
   ============================================================= */
{
  const q = (id) => document.getElementById("f-" + id);
  const RAD = Math.PI / 180;
  const tanM = (graus) => Math.tan((graus * RAD) / 2); // tangente da metade do ângulo
  const angulo = (t) => (2 * Math.atan(t)) / RAD;

  // so: proporção em que o comportamento foi confirmado (fora dela o site não calcula, pra não chutar)
  // tipo "h": horizontal medido na proporção "base" · "hfixo": horizontal igual em qualquer tela · "v": vertical
  const JOGOS = {
    cs2: { nome: "Counter-Strike 2", tipo: "h", base: 4 / 3, fixo: 90 },
    val: { nome: "Valorant", tipo: "hfixo", fixo: 103 },
    ow2: {
      nome: "Overwatch 2",
      tipo: "h",
      base: 16 / 9,
      min: 80,
      max: 103,
      passo: 1,
      so: 16 / 9,
    },
    r6: { nome: "Rainbow Six Siege", tipo: "v", min: 60, max: 90, passo: 1 },
    mc: { nome: "Minecraft (Java)", tipo: "v", min: 30, max: 110, passo: 1 },
  };
  const TELAS = [
    ["16:9", 16 / 9],
    ["16:10", 16 / 10],
    ["21:9 (2560×1080)", 64 / 27],
    ["21:9 (3440×1440)", 43 / 18],
    ["32:9", 32 / 9],
    ["4:3 (e 4:3 esticado)", 4 / 3],
    ["5:4", 5 / 4],
  ];
  const fmt = (n, c = 2) =>
    (Math.round(n * 10 ** c) / 10 ** c).toLocaleString("pt-BR", {
      maximumFractionDigits: c,
    });

  // monta os menus
  TELAS.forEach(([n, r], i) => q("tela").add(new Option(n, i)));
  Object.entries(JOGOS).forEach(([k, j]) =>
    q("jogo").add(new Option(j.nome, k)),
  );
  q("jogo").add(new Option("Outro jogo (digitar)", "outro"));

  /** tangente da metade do FOV VERTICAL que o jogo mostra numa tela de proporção r */
  function tvDoJogo(j, valor, r) {
    if (j.tipo === "v") return tanM(valor);
    if (j.tipo === "hfixo") return tanM(valor) / r;
    return tanM(valor) / j.base; // "h": a altura fica fixa e telas mais largas abrem dos lados
  }
  /** valor que se coloca no jogo pra ter essa visão (tv) */
  function valorNoJogo(j, tv) {
    if (j.tipo === "v") return angulo(tv);
    return angulo(tv * j.base);
  }

  function origem() {
    const k = q("jogo").value;
    if (k === "outro")
      return {
        j: {
          nome: "Seu jogo",
          tipo: q("tipo").value === "v" ? "v" : "h",
          base: +q("tipo").value || 0,
        },
        valor: +q("valor").value,
      };
    const j = JOGOS[k];
    return { j, valor: j.fixo ?? +q("valor").value };
  }

  function calcular() {
    const r = TELAS[+q("tela").value][1];
    const k = q("jogo").value;
    const j0 = k === "outro" ? null : JOGOS[k];
    // campos que dependem do jogo escolhido
    q("outro").hidden = k !== "outro";
    q("valor").disabled = !!(j0 && j0.fixo);
    if (j0 && j0.fixo) q("valor").value = j0.fixo;
    if (j0 && !j0.fixo) {
      q("valor").min = j0.min;
      q("valor").max = j0.max;
    } else {
      q("valor").min = 1;
      q("valor").max = 179;
    }
    q("fixo").hidden = !(j0 && j0.fixo);

    const { j, valor } = origem();
    const invalido =
      !(valor > 0 && valor < 180) || (j.tipo === "h" && !(j.base > 0));
    const v0 = j0 && !j0.fixo && (valor < j0.min || valor > j0.max);
    q("aviso-valor").hidden = !v0;
    if (v0)
      q("aviso-valor").textContent =
        "No " + j0.nome + " o valor vai de " + j0.min + " a " + j0.max + ".";
    const soOrigem = j0 && j0.so && Math.abs(j0.so - r) > 1e-6;
    if (soOrigem) {
      q("aviso-valor").hidden = false;
      q("aviso-valor").textContent =
        "Por enquanto o " + j0.nome + " só é calculado em telas 16:9.";
    }
    if (invalido || soOrigem) {
      BJ.calculate("fov", null);
      q("h").textContent = q("v").textContent = "–";
      q("lista").innerHTML = "";
      return;
    }
    const tv = tvDoJogo(j, valor, r);
    const H = angulo(tv * r),
      V = angulo(tv);
    function display(
      { horizontal: H, vertical: V, standard, wide },
      local = false,
    ) {
      q("h").textContent = fmt(H) + "°";
      q("v").textContent = fmt(V) + "°";
      if (local) q("zh").value = Math.round(H * 100) / 100;

      // mesma visão nos outros jogos
      q("lista").innerHTML = "";
      Object.entries(JOGOS).forEach(([kk, jj]) => {
        if (kk === k) return;
        const li = document.createElement("li");
        const nome = document.createElement("span");
        nome.textContent = jj.nome;
        const val = document.createElement("b");
        const obs = document.createElement("small");
        if (jj.so && Math.abs(jj.so - r) > 1e-6) {
          val.textContent = "só em 16:9";
          obs.textContent =
            "ainda não confirmamos como esse jogo se comporta nessa proporção";
          li.classList.add("fora");
        } else if (jj.fixo) {
          const tvj = tvDoJogo(jj, jj.fixo, r);
          val.textContent = "fixo";
          const dif = angulo(tvj * r) - H;
          obs.textContent =
            "mostra " +
            fmt(angulo(tvj * r), 1) +
            "° na horizontal (" +
            (Math.abs(dif) < 0.05
              ? "igual"
              : (dif > 0 ? "+" : "") + fmt(dif, 1) + "°") +
            ")";
        } else {
          const alvo =
            jj.tipo === "v" ? V : jj.base === 4 / 3 ? standard : wide;
          const ok = alvo >= jj.min - 1e-9 && alvo <= jj.max + 1e-9;
          val.textContent = ok
            ? fmt(alvo)
            : alvo < jj.min
              ? "abaixo de " + jj.min
              : "acima de " + jj.max;
          obs.textContent = ok
            ? jj.passo === 1 && Math.abs(alvo - Math.round(alvo)) > 0.01
              ? "o jogo só aceita inteiros: " +
                Math.round(alvo) +
                " fica mais perto"
              : "mesma visão"
            : "não dá pra igualar (vai de " + jj.min + " a " + jj.max + ")";
          if (!ok) li.classList.add("fora");
        }
        li.append(nome, val, obs);
        q("lista").append(li);
      });
    }
    display(
      {
        horizontal: H,
        vertical: V,
        standard: angulo((tv * 4) / 3),
        wide: angulo((tv * 16) / 9),
      },
      true,
    );
    BJ.calculate(
      "fov",
      {
        aspect: r,
        degrees: valor,
        reference: j.tipo === "v" ? 1 : j.tipo === "hfixo" ? r : j.base,
      },
      display,
    );
    calcularZoom();
  }

  // ---------- zoom ----------
  // Multiplicador por "distância no monitor": c = 0 casa o movimento bem perto da mira (tangentes),
  // c = 1 casa na borda da tela. Fórmula: atan(c·tan(Z/2)) / atan(c·tan(H/2)).
  function multiplicador(H, Z, c) {
    if (c === "360") return 1;
    c = +c;
    if (c === 0) return tanM(Z) / tanM(H);
    return Math.atan(c * tanM(Z)) / Math.atan(c * tanM(H));
  }
  function calcularZoom() {
    const H = +q("zh").value;
    const porX = q("zmodo").value === "x";
    q("zx-box").hidden = !porX;
    q("zf-box").hidden = porX;
    const ok = H > 0 && H < 180;
    let Z;
    if (porX) {
      const x = +q("zx").value;
      Z = ok && x > 0 ? angulo(tanM(H) / x) : NaN;
    } else Z = +q("zf").value;
    if (!ok || !(Z > 0 && Z < 180)) {
      BJ.calculate("zoom", null);
      q("zmult").textContent =
        q("zsens").textContent =
        q("zfov").textContent =
          "–";
      return;
    }
    const m = multiplicador(H, Z, q("zmet").value);
    const s = +q("zs").value;
    function displayZoom({ angle: Z, multiplier: m, magnification }) {
      q("zmult").textContent = "× " + fmt(m, 4);
      q("zsens").textContent = s > 0 ? fmt(s * m, 4) : "–";
      q("zfov").textContent = fmt(Z) + "°";
      q("zaumento").textContent = "ampliação " + fmt(magnification, 2) + "×";
    }
    displayZoom({ angle: Z, multiplier: m, magnification: tanM(H) / tanM(Z) });
    BJ.calculate(
      "zoom",
      {
        horizontal: H,
        byFactor: porX,
        amount: porX ? +q("zx").value : Z,
        method: q("zmet").value,
      },
      displayZoom,
    );
  }

  ["tela", "jogo", "valor", "tipo"].forEach((id) => {
    q(id).addEventListener("input", calcular);
    q(id).addEventListener("change", calcular);
  });
  ["zh", "zmodo", "zx", "zf", "zmet", "zs"].forEach((id) => {
    q(id).addEventListener("input", calcularZoom);
    q(id).addEventListener("change", calcularZoom);
  });
  q("cpy").addEventListener("click", (e) => {
    const t = q("zsens").textContent;
    if (t !== "–") BJ.copy(t.replace(",", "."), e.currentTarget);
  });

  q("jogo").value = "cs2";
  calcular();
  BJ.fov = { tvDoJogo, valorNoJogo, multiplicador, JOGOS };
}
