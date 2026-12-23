/* =============================================================
   FERRAMENTAS · MIRA DO CS2
   Monta a mira do CS2 e gera os comandos de console.

   Baseado no sistema novo de mira do CS2 (atualizações de 22 a
   30 de setembro de 2026): tamanhos em PIXELS, 10 estilos, contorno
   com cor própria e altura de tela de referência
   (cl_crosshair_screen_height), que faz a mira se ajustar sozinha
   em outras resoluções.

   Gera os comandos de console e também o código "CS..." da caixa
   "Compartilhar ou importar" do jogo (veja gerarCodigo). Os códigos
   antigos "CSGO-..." não funcionam mais no jogo.
   Usa $ e BJ (definidos antes, em mira.js e nucleo/base.js).
   ============================================================= */
{
  // Estilos do jogo (cl_crosshairstyle). "cruz" = desenhada com 4 barras na prévia.
  const ESTILOS = [
    [0, "Cruz dinâmica", "cruz"],
    [1, "Círculo dinâmico", "circulo"],
    [2, "Cruz dinâmica (clássica)", "cruz"],
    [3, "Círculo estático", "circulo"],
    [4, "Cruz estática", "cruz"],
    [5, "Cruz estática (reação ao tiro)", "cruz"],
    [6, "Só o ponto", "ponto"],
    [7, "Quad dinâmico (padrão do jogo)", "quad"],
    [8, "Quadrado estático", "quadrado"],
    [9, "Quad estático", "quad"],
  ];

  // Valores padrão do jogo
  const PADRAO = {
    style: 7,
    length: 8,
    gap: 4,
    thickness: 2,
    dot: 0,
    t: 0,
    recoil: 1,
    outline: 1,
    r: 0,
    g: 255,
    b: 0,
    a: 255,
    or: 0,
    og: 0,
    ob: 0,
    oa: 255,
    spread: 255,
    splitdist: 3,
    inner: 0,
    outer: 1,
    ratio: 1,
    altura: 1080,
    scopeDot: 1,
    scopeCor: 0,
  };

  // Cada ajuste → comando do console, na ordem em que o jogo exporta
  const COMANDOS = [
    ["style", "cl_crosshairstyle"],
    ["length", "cl_crosshair_length"],
    ["gap", "cl_crosshair_gap"],
    ["thickness", "cl_crosshair_thickness"],
    ["dot", "cl_crosshairdot"],
    ["outline", "cl_crosshair_drawoutline"],
    ["r", "cl_crosshaircolor_r"],
    ["g", "cl_crosshaircolor_g"],
    ["b", "cl_crosshaircolor_b"],
    ["a", "cl_crosshaircolor_a"],
    ["t", "cl_crosshair_t"],
    ["recoil", "cl_crosshair_recoil"],
    ["or", "cl_crosshairoutline_r"],
    ["og", "cl_crosshairoutline_g"],
    ["ob", "cl_crosshairoutline_b"],
    ["oa", "cl_crosshairoutline_a"],
    ["spread", "cl_crosshair_dynamic_spread_limit"],
    ["splitdist", "cl_crosshair_dynamic_splitdist"],
    ["inner", "cl_crosshair_dynamic_splitalpha_innermod"],
    ["outer", "cl_crosshair_dynamic_splitalpha_outermod"],
    ["ratio", "cl_crosshair_dynamic_maxdist_splitratio"],
    ["altura", "cl_crosshair_screen_height"],
    ["scopeDot", "cl_ironsight_dot_scale"],
    ["scopeCor", "cl_ironsight_usecrosshaircolor"],
  ];

  // Miras prontas, por categoria. Cada item: [nome, legenda, país, ajustes, código do jogo (opcional)]
  // Pros: valores do prosettings.net (dez/2026, já no sistema novo em pixels). Brasileiros primeiro.
  const pro = (length, thickness, gap, r, g, b, a, extra = {}) => ({
    style: 4,
    recoil: 0,
    dot: 0,
    outline: 0,
    length,
    thickness,
    gap,
    r,
    g,
    b,
    a,
    spread: 227,
    altura: 960,
    ...extra,
  });
  const PRONTAS = {
    Pros: [
      [
        "FalleN",
        "FURIA",
        "BR",
        pro(3, 2, 0, 123, 255, 106, 170, {
          splitdist: 6,
          inner: 1,
          outer: 0.45,
          ratio: 0.3,
        }),
      ],
      ["KSCERATO", "FURIA", "BR", pro(4, 1, 2, 0, 255, 57, 255)],
      ["yuurih", "FURIA", "BR", pro(2, 2, 1, 0, 255, 255, 255)],
      [
        "insani",
        "MIBR",
        "BR",
        pro(1, 1, 2, 0, 255, 255, 255, { spread: 242, altura: 1024 }),
      ],
      ["biguzera", "paiN Gaming", "BR", pro(2, 2, 1, 0, 255, 167, 255)],
      [
        "donk",
        "Team Spirit",
        "RU",
        pro(2, 2, 1, 255, 255, 0, 255, { inner: 0.1 }),
      ],
      ["m0NESY", "Falcons", "RU", pro(2, 1, 1, 0, 255, 255, 255)],
      [
        "ZywOo",
        "Team Vitality",
        "FR",
        pro(2, 2, 2, 218, 234, 123, 220, {
          splitdist: 2,
          spread: 181,
          altura: 768,
        }),
      ],
      [
        "ropz",
        "Team Vitality",
        "EE",
        pro(4, 1, 2, 0, 255, 0, 255, { spread: 255, altura: 1080 }),
      ],
      [
        "s1mple",
        "BC.Game",
        "UA",
        pro(3, 2, 2, 0, 255, 223, 255, { spread: 226 }),
      ],
      ["NiKo", "Falcons", "BA", pro(2, 3, 2, 0, 255, 145, 255)],
    ],
    Básicas: [
      [
        "Clássica verde",
        "pequena e limpa",
        null,
        { style: 4, length: 3, gap: 1, thickness: 1, outline: 0 },
      ],
      [
        "Ciano com contorno",
        "",
        null,
        {
          style: 4,
          length: 3,
          gap: 1,
          thickness: 1,
          outline: 1,
          r: 0,
          g: 255,
          b: 255,
        },
      ],
      [
        "Ponto amarelo",
        "só o ponto",
        null,
        { style: 6, thickness: 3, dot: 1, outline: 1, r: 255, g: 255, b: 0 },
      ],
      [
        "Cruz rosa",
        "",
        null,
        {
          style: 4,
          length: 4,
          gap: 2,
          thickness: 2,
          outline: 0,
          r: 255,
          g: 0,
          b: 255,
        },
      ],
      [
        "Branca + ponto",
        "",
        null,
        {
          style: 4,
          length: 3,
          gap: 2,
          thickness: 1,
          dot: 1,
          outline: 1,
          r: 255,
          g: 255,
          b: 255,
        },
      ],
      [
        "Dinâmica clássica",
        "abre ao andar e atirar",
        null,
        { style: 2, length: 4, gap: 1, thickness: 1, outline: 1 },
      ],
    ],
    // Zoeiras: ótimas pra personalizada, péssimas pra competitiva. kkkk
    Zoeira: [
      [
        "Brasileirinha",
        "verde e amarela",
        null,
        {
          style: 4,
          length: 5,
          thickness: 3,
          gap: 1,
          outline: 1,
          r: 0,
          g: 156,
          b: 59,
          or: 255,
          og: 223,
          ob: 0,
        },
      ],
      [
        "Torcida",
        "amarela e verde",
        null,
        {
          style: 4,
          length: 5,
          thickness: 3,
          gap: 1,
          outline: 1,
          r: 255,
          g: 223,
          b: 0,
          or: 0,
          og: 156,
          ob: 59,
        },
      ],
      [
        "Mira invisível",
        "confia no instinto",
        null,
        { style: 4, length: 3, thickness: 1, gap: 1, outline: 0, a: 0 },
      ],
      [
        "Fantasma",
        "quase invisível",
        null,
        {
          style: 4,
          length: 5,
          thickness: 2,
          gap: 2,
          outline: 0,
          r: 255,
          g: 255,
          b: 255,
          a: 45,
        },
      ],
      [
        "Cruzona",
        "não tem como errar",
        null,
        {
          style: 4,
          length: 20,
          thickness: 6,
          gap: 2,
          outline: 1,
          r: 0,
          g: 255,
          b: 255,
        },
      ],
      [
        "Sniper de pobre",
        "",
        null,
        {
          style: 4,
          length: 20,
          thickness: 1,
          gap: 10,
          dot: 1,
          outline: 0,
          r: 255,
          g: 255,
          b: 0,
        },
      ],
      [
        "Laser",
        "ponto vermelho",
        null,
        { style: 6, thickness: 2, dot: 1, outline: 0, r: 255, g: 0, b: 0 },
      ],
      [
        "Pixel gigante",
        "rosa choque",
        null,
        { style: 6, thickness: 10, dot: 1, outline: 1, r: 255, g: 0, b: 170 },
      ],
      [
        "Rambo",
        "vermelho e sem medo",
        null,
        {
          style: 4,
          length: 12,
          thickness: 4,
          gap: 3,
          dot: 1,
          outline: 1,
          r: 255,
          g: 0,
          b: 0,
        },
      ],
      [
        "Neon",
        "rosa com contorno ciano",
        null,
        {
          style: 4,
          length: 6,
          thickness: 3,
          gap: 2,
          outline: 1,
          r: 255,
          g: 0,
          b: 170,
          or: 0,
          og: 255,
          ob: 255,
        },
      ],
      [
        "Pato",
        "T amarelo, quack",
        null,
        {
          style: 4,
          length: 6,
          thickness: 4,
          gap: 0,
          t: 1,
          outline: 1,
          r: 255,
          g: 220,
          b: 0,
          or: 255,
          og: 120,
          ob: 0,
        },
      ],
      [
        "Quadradinho",
        "estilo quadrado",
        null,
        {
          style: 8,
          length: 6,
          thickness: 1,
          gap: 4,
          outline: 0,
          r: 0,
          g: 255,
          b: 0,
        },
      ],
      [
        "Bambolê",
        "estilo círculo",
        null,
        {
          style: 3,
          length: 4,
          thickness: 2,
          gap: 8,
          outline: 0,
          r: 255,
          g: 0,
          b: 255,
        },
      ],
      [
        "Prata tremendo",
        "gigante e nervosa",
        null,
        {
          style: 2,
          length: 14,
          thickness: 3,
          gap: 6,
          dot: 1,
          outline: 1,
          recoil: 1,
          r: 255,
          g: 255,
          b: 0,
        },
      ],
    ],
    // A mira do Rion tem só o código do jogo: clique copia o código pra importar no CS2.
    "Bora Jogar": [
      [
        "Mira do Rion",
        "fundador",
        null,
        null,
        "CSrqXwbw32MF6jYem6bb88pMicQrZRBLGd9pJGevucxhrA",
      ],
    ],
  };
  let categoria = "Pros";

  // ---------- código do jogo ("CS...") ----------
  // O formato não é publicado pela Valve. Descobrimos as partes abaixo comparando códigos reais exportados
  // do jogo (incluindo o da mira do Rion). O código só é gerado quando todos os ajustes usados estão em
  // partes já confirmadas; nos outros casos o site pede pra usar o console.
  //
  // 32 bytes → número inteiro → 44 letras em base 57 (a primeira letra é o dígito menos significativo).
  //  [0] soma de verificação   [1] versão (1)        [2-3] altura da tela
  //  [4] estilo + 0x20 recuo + 0x40 ponto + 0x80 T  [5-8] cor RGBA        [9-12] cor do contorno RGBA
  //  [13] espessura + 0x40 contorno completo / 0x80 meio contorno        [14] distância   [16] comprimento
  //  [17] limite de abertura   [18] distância da divisão
  //  [19-22] bits: 0-5 ?, 6-12 opacidade externa (×100 − 30), 13-19 proporção (×100), 20-31 zoom (padrão 0x5a0)
  const ALF = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789";
  const ZOOM_PADRAO = 0x5a0;

  /** Ajustes → código "CS...". Devolve { codigo } ou { erro } explicando o que falta. */
  function gerarCodigo(c) {
    if (c.gap < 0)
      return {
        erro: "Distância negativa ainda não entra no código: use o console.",
      };
    // Nos estilos estáticos, os ajustes de divisão (inner/outer/ratio) não mudam o desenho: vão com o padrão.
    if ([3, 4, 5, 6, 8, 9].includes(c.style))
      c = { ...c, inner: 0, outer: 1, ratio: 1 };
    if (c.inner !== 0 || c.scopeDot !== 1 || c.scopeCor)
      return {
        erro: "Ajustes avançados de opacidade interna ou do zoom ainda não entram no código: use o console.",
      };
    const b = new Uint8Array(32);
    b[1] = 1;
    b[2] = c.altura & 255;
    b[3] = c.altura >> 8;
    b[4] =
      c.style | (c.recoil ? 0x20 : 0) | (c.dot ? 0x40 : 0) | (c.t ? 0x80 : 0);
    b.set([c.r, c.g, c.b, c.a, c.or, c.og, c.ob, c.oa], 5);
    b[13] =
      (c.thickness & 0x3f) |
      (c.outline === 1 ? 0x40 : 0) |
      (c.outline === 2 ? 0x80 : 0);
    b[14] = c.gap;
    b[16] = c.length;
    b[17] = c.spread;
    b[18] = c.splitdist;
    const bits =
      (BigInt(Math.round(c.outer * 100) - 30) << 6n) |
      (BigInt(Math.round(c.ratio * 100)) << 13n) |
      (BigInt(ZOOM_PADRAO) << 20n);
    for (let i = 0; i < 4; i++)
      b[19 + i] = Number((bits >> BigInt(8 * i)) & 255n);
    b[0] = b.slice(1).reduce((x, y) => x + y, 0) & 255;
    let n = b.reduce((x, y) => (x << 8n) | BigInt(y), 0n);
    let codigo = "CS";
    for (let i = 0; i < 44; i++) {
      codigo += ALF[Number(n % 57n)];
      n /= 57n;
    }
    return { codigo };
  }

  /** Código "CS..." → ajustes. Devolve { ajustes, incompleto } ou null se o código for inválido. */
  function lerCodigo(texto) {
    const corpo = String(texto).trim().replace(/^CS/, "");
    if (corpo.length !== 44 || [...corpo].some((ch) => !ALF.includes(ch)))
      return null;
    let n = 0n;
    for (const ch of [...corpo].reverse())
      n = n * 57n + BigInt(ALF.indexOf(ch));
    const b = [];
    for (let i = 31; i >= 0; i--)
      b[i] = Number((n >> BigInt(8 * (31 - i))) & 255n);
    if ((b.slice(1).reduce((x, y) => x + y, 0) & 255) !== b[0] || b[1] !== 1)
      return null;
    const bits = b[19] | (b[20] << 8) | (b[21] << 16) | (b[22] * 2 ** 24);
    const ajustes = {
      altura: b[2] | (b[3] << 8),
      style: b[4] & 0x0f,
      dot: b[4] & 0x40 ? 1 : 0,
      r: b[5],
      g: b[6],
      b: b[7],
      a: b[8],
      or: b[9],
      og: b[10],
      ob: b[11],
      oa: b[12],
      thickness: b[13] & 0x3f,
      outline: b[13] & 0x80 ? 2 : b[13] & 0x40 ? 1 : 0,
      gap: b[14],
      length: b[16],
      spread: b[17],
      splitdist: b[18],
      outer: (((bits >>> 6) & 0x7f) + 30) / 100,
      ratio: ((bits >>> 13) & 0x7f) / 100,
      t: b[4] & 0x80 ? 1 : 0,
      recoil: b[4] & 0x20 ? 1 : 0,
      inner: 0,
      scopeDot: 1,
      scopeCor: 0,
    };
    // partes que o site ainda não sabe ler
    const incompleto =
      (b[4] & 0x10) !== 0 ||
      b[15] !== 0 ||
      (bits & 0x3f) !== 0 ||
      Math.floor(bits / 2 ** 20) !== ZOOM_PADRAO ||
      b.slice(23).some(Boolean);
    return { ajustes, incompleto };
  }

  // Miras prontas vêm com "seguir o recuo" desligado, como a dos pros (quem quiser liga no formulário).
  const BASE_PRONTA = { recoil: 0 };

  let C = { ...PADRAO };
  const q = (id) => $("c2-" + id);

  // ---------- comandos ----------
  const comandos = () => COMANDOS.map(([k, cmd]) => `${cmd} ${C[k]}`);

  /** Lê comandos colados (do console, de um site ou de um autoexec). */
  function lerComandos(texto) {
    const porNome = Object.fromEntries(COMANDOS.map(([k, cmd]) => [cmd, k]));
    let achou = 0;
    const novo = { ...C };
    for (const m of String(texto).matchAll(
      /(cl_[a-z_]+)\s+"?(-?\d+(?:\.\d+)?)"?/gi,
    )) {
      const k = porNome[m[1].toLowerCase()];
      if (k) {
        novo[k] = Number(m[2]);
        achou++;
      }
    }
    if (!achou) return false;
    C = novo;
    return true;
  }

  // ---------- prévia ----------
  // Desenha em pixels reais (como numa tela 1080p) e amplia 4x pra dar pra ver.
  function desenhar() {
    const cv = q("cv");
    const ctx = cv.getContext("2d");
    const Z = 4;
    const W = cv.width / Z,
      H = cv.height / Z;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const cx = Math.floor(W / 2),
      cy = Math.floor(H / 2);
    const cor = `rgba(${C.r},${C.g},${C.b},${C.a / 255})`;
    const corContorno = `rgba(${C.or},${C.og},${C.ob},${C.oa / 255})`;
    const T = Math.max(0, C.thickness),
      L = Math.max(0, C.length),
      G = C.gap;
    const tipo = (ESTILOS.find((e) => e[0] === C.style) || ESTILOS[4])[2];

    const rets = []; // [x, y, w, h] em pixels
    const meio = Math.floor(T / 2); // espessura par fica entre dois pixels
    if (tipo === "cruz" || tipo === "quad") {
      const d = Math.max(G, tipo === "cruz" && C.style === 2 ? G : 0);
      rets.push([cx + d + 1, cy - meio, L, T]); // direita
      rets.push([cx - d - L, cy - meio, L, T]); // esquerda
      rets.push([cx - meio, cy + d + 1, T, L]); // baixo
      if (!C.t) rets.push([cx - meio, cy - d - L, T, L]); // cima (some no estilo T)
    } else if (tipo === "quadrado") {
      const s = G + L;
      rets.push(
        [cx - s, cy - s, 2 * s + 1, T],
        [cx - s, cy + s - T + 1, 2 * s + 1, T],
      );
      rets.push(
        [cx - s, cy - s, T, 2 * s + 1],
        [cx + s - T + 1, cy - s, T, 2 * s + 1],
      );
    }
    if (C.dot || tipo === "ponto")
      rets.push([cx - meio, cy - meio, Math.max(1, T), Math.max(1, T)]);

    // contorno: completo = borda de 1px; metade = só em cima e à esquerda
    if (C.outline) {
      ctx.fillStyle = corContorno;
      rets.forEach(([x, y, w, h]) => {
        if (!w || !h) return;
        if (C.outline === 1)
          ctx.fillRect((x - 1) * Z, (y - 1) * Z, (w + 2) * Z, (h + 2) * Z);
        else {
          ctx.fillRect((x - 1) * Z, (y - 1) * Z, (w + 1) * Z, Z);
          ctx.fillRect((x - 1) * Z, (y - 1) * Z, Z, (h + 1) * Z);
        }
      });
    }
    ctx.fillStyle = cor;
    if (tipo === "circulo") {
      ctx.strokeStyle = cor;
      ctx.lineWidth = Math.max(1, T) * Z;
      ctx.beginPath();
      ctx.arc((cx + 0.5) * Z, (cy + 0.5) * Z, (G + L) * Z, 0, Math.PI * 2);
      ctx.stroke();
    }
    rets.forEach(([x, y, w, h]) => ctx.fillRect(x * Z, y * Z, w * Z, h * Z));

    q("aviso").classList.toggle("hide", tipo === "cruz" || tipo === "ponto");
  }

  // ---------- tela ----------
  const hex = (r, g, b) =>
    "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  function mostrar() {
    q("style").value = C.style;
    [
      "length",
      "gap",
      "thickness",
      "altura",
      "spread",
      "splitdist",
      "inner",
      "outer",
      "ratio",
      "scopeDot",
    ].forEach((k) => {
      q(k).value = C[k];
      const o = q("o-" + k);
      if (o) o.textContent = C[k];
    });
    q("dot").checked = !!C.dot;
    q("t").checked = !!C.t;
    q("recoil").checked = !!C.recoil;
    q("scopeCor").checked = !!C.scopeCor;
    q("outline").value = C.outline;
    q("cor").value = hex(C.r, C.g, C.b);
    q("a").value = C.a;
    q("o-a").textContent = C.a;
    q("ocor").value = hex(C.or, C.og, C.ob);
    q("oa").value = C.oa;
    q("o-oa").textContent = C.oa;
    q("negativo").classList.toggle("hide", !(C.gap < 0 && C.style !== 2));
    q("cmd").textContent = comandos().join("; ");
    const g = gerarCodigo(C);
    q("codigo").textContent = g.codigo || g.erro;
    BJ.calculate(
      "cs2",
      g.codigo ? C : null,
      ({ codigo }) => {
        q("codigo").textContent = codigo;
      },
      true,
    );
    q("codigo").classList.toggle("sem-codigo", !g.codigo);
    q("copiar-codigo").disabled = !g.codigo;
    desenhar();
  }

  function ler() {
    C.style = +q("style").value;
    [
      "length",
      "gap",
      "thickness",
      "altura",
      "spread",
      "splitdist",
      "inner",
      "outer",
      "ratio",
      "scopeDot",
    ].forEach((k) => (C[k] = Number(q(k).value)));
    C.dot = q("dot").checked ? 1 : 0;
    C.t = q("t").checked ? 1 : 0;
    C.recoil = q("recoil").checked ? 1 : 0;
    C.scopeCor = q("scopeCor").checked ? 1 : 0;
    C.outline = +q("outline").value;
    [C.r, C.g, C.b] = rgb(q("cor").value);
    C.a = +q("a").value;
    [C.or, C.og, C.ob] = rgb(q("ocor").value);
    C.oa = +q("oa").value;
    mostrar();
  }

  // monta a lista de estilos e as miras prontas
  q("style").innerHTML = ESTILOS.map(
    ([n, nome]) => `<option value="${n}">${n} · ${nome}</option>`,
  ).join("");
  /** Pros: Brasil primeiro, depois os países em ordem alfabética (usa BANDEIRAS do mira.js). */
  const ordenar = (lista) =>
    [...lista].sort((x, y) => {
      const px = x[2] === "BR" ? "" : (BANDEIRAS[x[2]] || ["~"])[0];
      const py = y[2] === "BR" ? "" : (BANDEIRAS[y[2]] || ["~"])[0];
      return (
        px.localeCompare(py, "pt-BR") ||
        x[0].localeCompare(y[0], "pt-BR", { sensitivity: "base" })
      );
    });

  function montarProntas() {
    const cats = q("cats");
    cats.textContent = "";
    Object.keys(PRONTAS).forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c;
      b.setAttribute("aria-pressed", c === categoria);
      b.addEventListener("click", () => {
        categoria = c;
        montarProntas();
      });
      cats.append(b);
    });
    const grade = q("prontas");
    grade.textContent = "";
    (categoria === "Pros" ? ordenar(PRONTAS.Pros) : PRONTAS[categoria]).forEach(
      ([nome, sub, pais, v, codigo]) => {
        const b = document.createElement("button");
        b.type = "button";
        const s = document.createElement("span");
        s.textContent = nome;
        if (pais) {
          s.insertAdjacentHTML("afterbegin", bandeira(pais));
          b.title = nome + " · " + (BANDEIRAS[pais] || ["?"])[0];
        }
        b.append(s);
        if (sub) {
          const sm = document.createElement("small");
          sm.textContent = sub;
          b.append(sm);
        }
        b.addEventListener("click", (e) => {
          // miras salvas pelo código do jogo: lê o código pra mostrar a prévia
          C = {
            ...PADRAO,
            ...BASE_PRONTA,
            ...(codigo ? lerCodigo(codigo).ajustes : v),
          };
          mostrar();
          BJ.toast("Mira " + nome + " carregada", 1400);
        });
        grade.append(b);
      },
    );
  }
  montarProntas();

  q("form").addEventListener("input", ler);
  q("copiar").addEventListener("click", (e) =>
    BJ.copy(comandos().join("; "), e.currentTarget),
  );
  q("copiar-cfg").addEventListener("click", (e) =>
    BJ.copy(comandos().join("\n"), e.currentTarget),
  );
  q("copiar-codigo").addEventListener("click", (e) => {
    const g = gerarCodigo(C);
    if (g.codigo) {
      BJ.copy(q("codigo").textContent, e.currentTarget);
      BJ.toast(
        "Código copiado! No CS2: Mira → Compartilhar ou importar → cole → Importar.",
        3500,
      );
    }
  });
  q("carregar").addEventListener("click", () => {
    const lido = lerCodigo(q("imp").value);
    if (lido) {
      C = { ...PADRAO, ...lido.ajustes };
      mostrar();
      BJ.toast(
        lido.incompleto
          ? "Código carregado, mas alguns ajustes dele o site ainda não lê. Confira no jogo."
          : "Código carregado ✅",
        lido.incompleto ? 4000 : 1400,
      );
      return;
    }
    if (lerComandos(q("imp").value)) {
      mostrar();
      BJ.toast("Mira carregada ✅", 1400);
    } else
      BJ.toast(
        "Não reconheci: cole um código CS... ou comandos cl_crosshair...",
        2500,
      );
  });
  q("padrao").addEventListener("click", () => {
    C = { ...PADRAO };
    mostrar();
  });

  // Para testes e para o Dio: BJ.miraCS2.comandos()
  BJ.miraCS2 = {
    comandos,
    lerComandos,
    gerarCodigo,
    lerCodigo,
    estado: () => ({ ...C }),
  };
  C = { ...PADRAO, ...BASE_PRONTA, ...PRONTAS.Básicas[0][3] };
  mostrar();
}
