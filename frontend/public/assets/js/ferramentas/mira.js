/* =============================================================
   FERRAMENTAS · MIRA DO VALORANT
   Montador de mira, miras prontas (PRE) e leitura de códigos.
   Para adicionar uma mira pronta: copie uma linha da lista PRE e troque nome, time e código.
   ============================================================= */

// atalho usado em todas as ferramentas desta página
const $ = (id) => document.getElementById(id);

// ===== MIRA =====
// (cores, leitura de código e desenho ficam em assets/js/compartilhado/mira-nucleo.js)
let M = { ...DEF };
// Miras prontas. Formato: [nome, time/descrição, código ou ajustes].
// Códigos dos pros conferidos no prosettings.net em dezembro de 2026.
const PRE = {
  // [nome, time, código, país]. País em código de 2 letras (BR, US, AR...); veja BANDEIRAS logo abaixo.
  Pros: [
    // 🇧🇷 Brasil
    ["aspas", "FUT Esports", "0;P;h;0;0l;4;0o;0;0a;1;0f;0;1b;0", "BR"],
    [
      "Less",
      "KRÜ Esports",
      "0;s;1;P;o;1;d;1;f;0;0l;2;0o;0;0a;1;0f;0;1b;0",
      "BR",
    ],
    [
      "Sacy",
      "criador de conteúdo",
      "0;P;c;5;o;1;0t;1;0l;4;0o;1;0a;1;0f;0;1t;3;1o;2;1a;1;1m;0;1f;0",
      "BR",
    ],
    [
      "pANcada",
      "Free Agent",
      "0;c;1;s;1;P;c;4;h;0;f;0;s;0;0l;3;0o;2;0a;1;0f;0;1b;0",
      "BR",
    ],
    [
      "tuyz",
      "w7m esports",
      "0;s;1;P;h;0;f;0;m;1;0l;3;0o;2;0a;1;0f;0;1b;0",
      "BR",
    ],
    ["cortezia", "LOUD", "0;P;c;5;h;0;f;0;0l;3;0o;2;0a;1;0f;0;1b;0", "BR"],
    ["heat", "KRÜ Esports", "0;s;1;P;o;1;d;1;f;0;0b;0;1b;0;S;s;1.4;o;1", "BR"],
    ["mwzera", "Team Solid", "0;P;c;4;h;0;f;0;0l;2;0o;2;0a;1;0f;0;1b;0", "BR"],
    ["qck", "w7m esports", "0;P;c;5;o;1;d;1;z;1;f;0;0b;0;1b;0", "BR"],
    [
      "artzin",
      "LOUD",
      "0;s;1;P;c;8;u;000000FF;h;0;b;1;0l;4;0o;0;0a;1;0f;0;1b;0;S;c;5;o;1",
      "BR",
    ],
    ["kon4n", "Team Solid", "0;P;c;4;h;0;0l;4;0o;2;0a;1;0f;0;1b;0", "BR"],
    [
      "Khalil",
      "Free Agent",
      "0;P;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1t;0;1l;0;1o;0;1a;0;1m;0;1f;0",
      "BR",
    ],
    // 🌎 Resto do mundo (a lista é ordenada por país automaticamente)
    [
      "TenZ",
      "T1",
      "0;s;1;P;c;5;o;0;0l;4;0o;0;0a;1;0f;0;1b;0;S;c;5;s;0.7;o;1",
      "CA",
    ],
    [
      "f0rsakeN",
      "Paper Rex",
      "0;p;0;c;1;s;1;P;h;0;f;0;s;0;0l;3;0v;3;0g;1;0o;0;0a;1;0f;0;1b;0;A;o;1;d;1;0b;0;1b;0;S;d;0",
      "ID",
    ],
    [
      "something",
      "Paper Rex",
      "0;s;1;P;h;0;0l;2;0o;1;0a;1;0f;0;1b;0;S;c;0;s;0.713;o;1",
      "RU",
    ],
    [
      "Demon1",
      "Free Agent",
      "0;p;0;s;1;P;o;1;f;0;0t;1;0l;3;0o;2;0a;1;0f;0;1b;0;A;o;1;0t;1;0l;3;0o;2;0a;1;0f;0;1b;0;S;c;1;o;1",
      "US",
    ],
    [
      "Zekken",
      "NRG",
      "0;s;1;P;c;1;t;2;o;1;d;1;0b;0;1b;0;S;b;1;c;8;s;0.823",
      "US",
    ],
    ["yay", "Masterclass", "0;s;1;P;o;1;d;1;z;1;0b;0;1b;0;S;o;1", "US"],
    [
      "Jinggg",
      "All Gamers",
      "0;s;1;P;c;5;o;1;f;0;m;1;0t;3;0l;0;0v;1;0g;1;0o;0;0a;1;0f;0;1t;1;1l;4;1g;1;1o;0;1a;1;1m;0;1f;0;S;c;5;o;1",
      "SG",
    ],
    [
      "ScreaM",
      "Clutchain",
      "0;s;1;P;c;5;o;1;d;1;f;0;0t;6;0l;0;0a;1;0f;0;1b;0;S;c;6;s;0.949;o;1",
      "BE",
    ],
    ["marteen", "Fnatic", "0;s;1;P;c;5;o;1;0l;3;0o;0;0a;1;0f;0;1b;0", "CZ"],
    [
      "Alfajer",
      "Gentle Mates",
      "0;p;0;s;1;P;h;0;f;0;0l;2;0o;2;0a;1;0f;0;1b;0;A;c;5;o;1;d;1;0b;0;1b;0;S;s;0.628;o;1",
      "TR",
    ],
    [
      "benjyfishy",
      "Team Heretics",
      "0;c;1;s;1;P;c;7;h;0;f;0;m;1;0l;2;0o;1;0a;1;0f;0;1b;0;S;s;1.001",
      "GB",
    ],
    [
      "t3xture",
      "Gen.G",
      "0;s;1;P;o;0;f;0;0l;3;0o;2;0a;1;0f;0;1b;0;S;o;0",
      "KR",
    ],
    [
      "ZmjjKK",
      "XLG Esports",
      "0;P;h;0;d;1;f;0;0l;2;0v;2;0g;1;0o;1;0f;0;1b;0",
      "CN",
    ],
    ["florescent", "Free Agent", "0;P;o;1;d;1;0b;0;1b;0", "US"],
    [
      "Derke",
      "Aurora",
      "0;P;o;1;0t;1;0l;4;0o;2;0a;1;0f;0;1t;0;1l;1;1o;0;1a;1;1m;0;1f;0",
      "FI",
    ],
    [
      "Chronicle",
      "Team Vitality",
      "0;P;h;0;f;0;0t;1;0l;4;0o;0;0a;1;0f;0;1b;0",
      "RU",
    ],
    [
      "Boaster",
      "Gentle Mates",
      "0;s;1;P;c;1;o;1;d;1;0l;0;0o;2;0a;1;0f;0;1t;0;1l;0;1o;0;1a;0;S;c;1;o;1",
      "GB",
    ],
    ["kaajak", "Fnatic", "0;s;1;P;o;1;d;1;f;0;0b;0;1b;0;S;s;0.603;o;1", "PL"],
    [
      "Saadhak",
      "KRÜ Esports",
      "0;s;1;P;c;3;h;0;d;1;z;1;a;0.7;0t;1;0l;2;0a;1;0f;0;1t;3;1o;1;1a;0.7;1m;0;1f;0;S;c;5;s;0;o;1",
      "AR",
    ],
  ],
  Zoeira: [
    [
      "Sorriso",
      "amarelo",
      "0;P;c;4;t;2;o;1;d;1;z;3;a;0;0t;10;0l;2;0o;2;0a;1;0f;0;1b;0",
    ],
    [
      "Sorriso verde",
      "",
      "0;s;1;P;c;1;t;2;o;1;0t;10;0o;0;0a;1;0f;0;1t;3;1l;3;1o;0;1a;0;1m;0;1f;0",
    ],
    [
      "Moinho",
      "",
      "0;P;t;6;o;1;d;1;z;6;a;0;0t;10;0l;20;0o;20;0a;1;0f;0;1t;10;1l;10;1o;40;1a;1",
    ],
    [
      "Quadrado",
      "",
      "0;P;c;1;o;1;0t;10;0l;1;0o;5;0a;1;0f;0;1l;0;1o;0;1a;1;1m;0;1f;0",
    ],
    [
      "Girassol",
      "",
      "0;P;c;5;o;1;0t;8;0l;3;0o;2;0a;0;0f;0;1l;3;1o;3;1a;0;1m;0;1f;0",
    ],
    [
      "Bloquinho",
      "",
      "0;P;c;5;t;3;o;1;f;0;m;1;0t;4;0l;5;0o;0;0a;1;0f;0;1t;8;1l;3;1o;0;1a;1;1m;0;1f;0",
    ],
    ["Mira invisível", "confia no instinto", "0;P;h;0;d;0;0b;0;1b;0"],
    [
      "Pixel rosa",
      "no jogo o ponto é quadrado",
      "0;P;c;6;h;0;d;1;z;6;0b;0;1b;0",
    ],
    ["Laser", "ponto vermelho", "0;P;c;7;h;0;d;1;z;2;0b;0;1b;0"],
    [
      "Cruzona",
      "não tem como errar",
      "0;P;c;5;h;1;0t;10;0l;20;0o;0;0a;1;0f;0;1b;0",
    ],
    [
      "Sniper de pobre",
      "",
      "0;P;c;4;h;0;d;1;z;1;0t;1;0l;20;0o;10;0a;1;0f;0;1t;1;1l;20;1o;40;1a;1;1m;0;1f;0",
    ],
    [
      "Escada",
      "só pra cima",
      "0;P;c;1;h;0;0t;2;0l;0;0v;20;0g;1;0o;3;0a;1;0f;0;1b;0",
    ],
    [
      "Horizonte",
      "só pros lados",
      "0;P;c;5;h;0;0t;2;0l;20;0v;0;0g;1;0o;3;0a;1;0f;0;1b;0",
    ],
    [
      "Alvo",
      "laranja",
      "0;P;c;8;u;FF8800FF;h;1;d;1;z;2;0t;2;0l;4;0o;6;0a;1;0f;0;1t;2;1l;4;1o;16;1a;1;1m;0;1f;0",
    ],
    ["Quadradão", "", "0;P;c;1;h;0;0t;10;0l;10;0o;10;0a;1;0f;0;1b;0"],
    [
      "Matrix",
      "verde hacker",
      "0;P;c;1;h;0;0t;1;0l;20;0o;1;0a;1;0f;0;1t;1;1l;20;1o;25;1a;0.5;1m;0;1f;0",
    ],
    [
      "Rambo",
      "vermelho e sem medo",
      "0;P;c;7;h;1;d;1;z;4;0t;4;0l;10;0o;4;0a;1;0f;0;1t;4;1l;10;1o;20;1a;1;1m;0;1f;0",
    ],
    [
      "Fantasma",
      "quase invisível",
      "0;P;c;0;h;0;0t;2;0l;6;0o;4;0a;0.2;0f;0;1b;0",
    ],
    [
      "Colírio",
      "olho no ponto",
      "0;P;c;5;h;0;d;1;z;2;0b;0;1t;1;1l;6;1o;30;1a;1;1m;0;1f;0",
    ],
    [
      "Corredor",
      "só em pé",
      "0;P;c;4;h;0;0b;0;1t;2;1l;0;1v;20;1g;1;1o;10;1a;1;1m;0;1f;0",
    ],
    [
      "Wi-Fi ruim",
      "treme sozinha",
      "0;P;c;3;h;0;0t;2;0l;4;0o;2;0a;1;0f;1;0m;1;1t;2;1l;2;1o;10;1a;0.5;1m;1;1f;1",
    ],
    ["Lua cheia", "", "0;P;c;0;h;1;t;6;o;1;d;1;z;6;0b;0;1b;0"],
    [
      "Pirulito",
      "",
      "0;P;c;6;h;0;d;1;z;4;0t;1;0l;0;0v;10;0g;1;0o;4;0a;1;0f;0;1b;0",
    ],
    [
      "Avião",
      "decolando",
      "0;P;c;0;h;0;d;1;z;3;0t;1;0l;20;0v;3;0g;1;0o;3;0a;1;0f;0;1b;0",
    ],
    [
      "Grade",
      "jogo da velha?",
      "0;P;c;1;h;0;0t;1;0l;8;0o;8;0a;1;0f;0;1t;1;1l;8;1o;24;1a;1;1m;0;1f;0",
    ],
    [
      "Neon",
      "rosa choque",
      "0;P;c;8;u;FF00AAFF;h;1;t;2;o;1;0t;3;0l;6;0o;3;0a;1;0f;0;1b;0",
    ],
    [
      "Roxinho",
      "pastel",
      "0;P;c;8;u;C084FCFF;h;0;0t;1;0l;5;0o;2;0a;1;0f;0;1b;0",
    ],
    [
      "Mira do bronze",
      "gigante e confusa",
      "0;P;c;4;h;1;d;1;z;3;0t;3;0l;14;0o;6;0a;1;0f;1;0m;1;1t;3;1l;14;1o;28;1a;1;1m;1;1f;1",
    ],
    ["Pato", "quack", "0;P;c;4;h;1;d;1;z;5;0t;6;0l;3;0o;6;0a;1;0f;0;1b;0"],
    [
      "Mira do Ferro",
      "mexe tudo",
      "0;P;c;7;h;1;0t;4;0l;12;0o;12;0a;1;0f;1;0m;1;1t;4;1l;10;1o;30;1a;1;1m;1;1f;1",
    ],
  ],
  Básicas: [
    ["Ponto ciano", "", { c: 5, h: 1, t: 1, o: 1, d: 1, z: 3, ib: 0, ob: 0 }],
    ["Cruz verde", "", { c: 1, h: 0, d: 0, ib: 1, il: 4, it: 2, io: 2, ob: 0 }],
    [
      "Clássica",
      "",
      { c: 5, h: 1, t: 1, o: 1, d: 0, ib: 1, il: 5, it: 2, io: 3, ob: 0 },
    ],
    ["Rosa fina", "", { c: 6, h: 0, d: 0, ib: 1, il: 4, it: 1, io: 2, ob: 0 }],
    [
      "Amarela + ponto",
      "",
      {
        c: 4,
        h: 1,
        t: 1,
        o: 0.8,
        d: 1,
        z: 2,
        ib: 1,
        il: 3,
        it: 2,
        io: 3,
        ob: 0,
      },
    ],
    [
      "Mini vermelha",
      "",
      { c: 7, h: 1, t: 1, o: 1, d: 0, ib: 1, il: 2, it: 2, io: 1, ob: 0 },
    ],
    [
      "Cruz grande",
      "",
      { c: 0, h: 1, t: 1, o: 0.6, d: 0, ib: 1, il: 8, it: 2, io: 4, ob: 0 },
    ],
    ["Padrão do jogo", "", {}],
  ],
  "Bora Jogar": [
    [
      "Mira do Rion",
      "fundador",
      "0;P;c;8;b;1;t;1;o;1;z;2;a;1;0t;0;0l;0;0v;0;0o;0;0a;0;0s;1;0e;1;1t;1;1l;3;1v;3;1o;2;1a;1;1s;1;1e;1;u;FF0000FF;d;0;h;1;0g;0;1g;0;0f;0;1f;0;0m;0;1m;0;0b;0;1b;1;m;0",
    ],
  ],
};

const swc = $("cols");
COLS.forEach(([n, h], i) => {
  const b = document.createElement("button");
  b.style.background = h;
  b.title = n;
  b.setAttribute("aria-label", n);
  b.addEventListener("click", () => {
    M.c = i;
    M.u = "";
    M.raw = "";
    sync();
  });
  swc.append(b);
});
const cin = document.createElement("input");
cin.type = "color";
cin.title = "Cor personalizada";
cin.setAttribute("aria-label", "Cor personalizada");
cin.value = "#ff8800";
cin.addEventListener("input", () => {
  M.c = 8;
  M.u = cin.value.slice(1).toUpperCase();
  M.raw = "";
  sync();
});
swc.append(cin);
const F = [
  ["m-h", "h", "b"],
  ["m-t", "t"],
  ["m-o", "o"],
  ["m-d", "d", "b"],
  ["m-z", "z"],
  ["m-ib", "ib", "b"],
  ["m-il", "il"],
  ["m-it", "it"],
  ["m-io", "io"],
  ["m-ob", "ob", "b"],
  ["m-ol", "ol"],
  ["m-ot", "ot"],
  ["m-oo", "oo"],
];
F.forEach(([id, k, b]) =>
  $(id).addEventListener("input", () => {
    M[k] = b ? ($(id).checked ? 1 : 0) : +$(id).value;
    if (k === "il") M.iv = null;
    if (k === "ol") M.ov = null;
    M.raw = "";
    sync(true);
  }),
);
function draw() {
  paint($("cv"), M, 4);
}
function sync(fromInput) {
  if (!fromInput)
    F.forEach(([id, k, b]) => {
      if (b) $(id).checked = !!M[k];
      else $(id).value = M[k];
    });
  F.forEach(([id, k, b]) => {
    if (!b) $("o-" + id).textContent = M[k];
  });
  [...swc.querySelectorAll("button")].forEach((b, i) =>
    b.setAttribute("aria-pressed", i === M.c),
  );
  $("code").textContent = M.raw || codeOf(M);
  BJ.calculate(
    "valorant",
    M.raw ? null : M,
    ({ codigo }) => {
      $("code").textContent = codigo;
    },
    true,
  );
  draw();
}
function load(code, name) {
  const S = parseCode(code);
  if (!S) {
    BJ.toast("Esse código não parece uma mira do Valorant", 2200);
    return;
  }
  M = { ...S, raw: code.trim() };
  sync();
  if (name) BJ.toast("Mira " + name + " carregada", 1400);
}
$("cpy").addEventListener("click", (e) =>
  BJ.copy($("code").textContent, e.currentTarget),
);
$("impb").addEventListener("click", () => {
  const v = $("imp").value.trim();
  if (v) load(v, "importada");
});
$("imp").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("impb").click();
});
document.querySelectorAll("#bgs button").forEach((b) =>
  b.addEventListener("click", () => {
    $("prev").className = "prev " + b.dataset.b;
    document
      .querySelectorAll("#bgs button")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
  }),
);
const NOTES = {
  "Bora Jogar": "Miras da galera do Bora Jogar.",
  Pros: "Primeiro os pros do Brasil, depois os outros países em ordem alfabética. Códigos conferidos no prosettings.net em dezembro de 2026; os pros mudam de mira de vez em quando.",
  Zoeira:
    "Miras de zoeira: ótimas pra personalizada, péssimas pra ranqueada. kkkk",
  Básicas: "Miras simples pra começar.",
};
let pc = "Pros";
// Bandeiras desenhadas (o Windows não mostra emojis de bandeira). [nome do país, desenho 20x14]
const BANDEIRAS = {
  BR: [
    "Brasil",
    '<rect width="20" height="14" fill="#009c3b"/><path d="M10 2 18 7 10 12 2 7z" fill="#ffdf00"/><circle cx="10" cy="7" r="2.8" fill="#002776"/>',
  ],
  AR: [
    "Argentina",
    '<rect width="20" height="14" fill="#74acdf"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><circle cx="10" cy="7" r="1.4" fill="#f6b40e"/>',
  ],
  BE: [
    "Bélgica",
    '<rect width="6.67" height="14" fill="#000"/><rect x="6.67" width="6.67" height="14" fill="#fdda24"/><rect x="13.33" width="6.67" height="14" fill="#ef3340"/>',
  ],
  CA: [
    "Canadá",
    '<rect width="20" height="14" fill="#fff"/><rect width="5" height="14" fill="#d52b1e"/><rect x="15" width="5" height="14" fill="#d52b1e"/><path d="M10 3.2l.9 1.8 1.2-.5-.4 2.4 1.4-1-.2 1.2 1.2.3-2.3 1.7.3.9H10.4V11h-.8V9.9H7.9l.3-.9-2.3-1.7 1.2-.3-.2-1.2 1.4 1-.4-2.4 1.2.5z" fill="#d52b1e"/>',
  ],
  CN: [
    "China",
    '<rect width="20" height="14" fill="#de2910"/><path d="M4 1.8l.7 2.1h2.2l-1.8 1.3.7 2.1L4 6 2.2 7.3l.7-2.1L1.1 3.9h2.2z" fill="#ffde00"/><circle cx="8.2" cy="2" r=".55" fill="#ffde00"/><circle cx="9.3" cy="3.6" r=".55" fill="#ffde00"/><circle cx="9.3" cy="5.6" r=".55" fill="#ffde00"/><circle cx="8.2" cy="7.1" r=".55" fill="#ffde00"/>',
  ],
  KR: [
    "Coreia do Sul",
    '<rect width="20" height="14" fill="#fff"/><path d="M7 7a3 3 0 0 1 6 0z" fill="#cd2e3a"/><path d="M7 7a3 3 0 0 0 6 0z" fill="#0047a0"/><g fill="#000"><rect x="2.4" y="2.3" width="2.6" height=".6" transform="rotate(-34 3.7 2.6)"/><rect x="15" y="2.3" width="2.6" height=".6" transform="rotate(34 16.3 2.6)"/><rect x="2.4" y="11.1" width="2.6" height=".6" transform="rotate(34 3.7 11.4)"/><rect x="15" y="11.1" width="2.6" height=".6" transform="rotate(-34 16.3 11.4)"/></g>',
  ],
  US: [
    "Estados Unidos",
    '<rect width="20" height="14" fill="#fff"/><g fill="#b22234"><rect width="20" height="1.08"/><rect y="2.15" width="20" height="1.08"/><rect y="4.3" width="20" height="1.08"/><rect y="6.46" width="20" height="1.08"/><rect y="8.62" width="20" height="1.08"/><rect y="10.77" width="20" height="1.08"/><rect y="12.92" width="20" height="1.08"/></g><rect width="8.5" height="7.54" fill="#3c3b6e"/>',
  ],
  FI: [
    "Finlândia",
    '<rect width="20" height="14" fill="#fff"/><rect x="5.5" width="3.5" height="14" fill="#002f6c"/><rect y="5.25" width="20" height="3.5" fill="#002f6c"/>',
  ],
  ID: [
    "Indonésia",
    '<rect width="20" height="14" fill="#fff"/><rect width="20" height="7" fill="#ce1126"/>',
  ],
  PL: [
    "Polônia",
    '<rect width="20" height="14" fill="#dc143c"/><rect width="20" height="7" fill="#fff"/>',
  ],
  GB: [
    "Reino Unido",
    '<rect width="20" height="14" fill="#012169"/><path d="M0 0l20 14M20 0 0 14" stroke="#fff" stroke-width="2.8"/><path d="M0 0l20 14M20 0 0 14" stroke="#c8102e" stroke-width="1"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="4.2"/><path d="M10 0v14M0 7h20" stroke="#c8102e" stroke-width="2.4"/>',
  ],
  RU: [
    "Rússia",
    '<rect width="20" height="14" fill="#fff"/><rect y="4.67" width="20" height="4.67" fill="#0039a6"/><rect y="9.33" width="20" height="4.67" fill="#d52b1e"/>',
  ],
  SG: [
    "Singapura",
    '<rect width="20" height="14" fill="#fff"/><rect width="20" height="7" fill="#ef3340"/><circle cx="4.6" cy="3.5" r="2.2" fill="#fff"/><circle cx="5.5" cy="3.5" r="2.2" fill="#ef3340"/><circle cx="7.6" cy="2.4" r=".45" fill="#fff"/><circle cx="8.6" cy="3.6" r=".45" fill="#fff"/><circle cx="6.6" cy="3.6" r=".45" fill="#fff"/><circle cx="7" cy="4.9" r=".45" fill="#fff"/><circle cx="8.2" cy="4.9" r=".45" fill="#fff"/>',
  ],
  CZ: [
    "Tchéquia",
    '<rect width="20" height="14" fill="#fff"/><rect y="7" width="20" height="7" fill="#d7141a"/><path d="M0 0l9 7-9 7z" fill="#11457e"/>',
  ],
  FR: [
    "França",
    '<rect width="6.67" height="14" fill="#002395"/><rect x="6.67" width="6.67" height="14" fill="#fff"/><rect x="13.33" width="6.67" height="14" fill="#ed2939"/>',
  ],
  UA: [
    "Ucrânia",
    '<rect width="20" height="14" fill="#ffd500"/><rect width="20" height="7" fill="#005bbb"/>',
  ],
  EE: [
    "Estônia",
    '<rect width="20" height="14" fill="#fff"/><rect width="20" height="4.67" fill="#0072ce"/><rect y="4.67" width="20" height="4.67" fill="#000"/>',
  ],
  BA: [
    "Bósnia e Herzegovina",
    '<rect width="20" height="14" fill="#002395"/><path d="M5 0h10v14z" fill="#fecb00"/><g fill="#fff"><circle cx="4.6" cy="1" r=".55"/><circle cx="6.3" cy="3.4" r=".55"/><circle cx="8" cy="5.8" r=".55"/><circle cx="9.7" cy="8.2" r=".55"/><circle cx="11.4" cy="10.6" r=".55"/><circle cx="13.1" cy="13" r=".55"/></g>',
  ],
  TR: [
    "Turquia",
    '<rect width="20" height="14" fill="#e30a17"/><circle cx="7.5" cy="7" r="3.5" fill="#fff"/><circle cx="8.4" cy="7" r="2.8" fill="#e30a17"/><path d="M12.2 7l1.9-.6-1.2 1.6V6l1.2 1.6z" fill="#fff"/>',
  ],
};
const bandeira = (cc) =>
  BANDEIRAS[cc]
    ? `<svg class="bandeira" viewBox="0 0 20 14" role="img" aria-label="${BANDEIRAS[cc][0]}">${BANDEIRAS[cc][1]}</svg>`
    : "";

/** Pros: Brasil primeiro, depois os países em ordem alfabética, e os jogadores em ordem alfabética. */
const ordenarPros = (lista) =>
  [...lista].sort((a, b) => {
    const pa = a[3] === "BR" ? "" : (BANDEIRAS[a[3]] || ["~"])[0];
    const pb = b[3] === "BR" ? "" : (BANDEIRAS[b[3]] || ["~"])[0];
    return (
      pa.localeCompare(pb, "pt-BR") ||
      a[0].localeCompare(b[0], "pt-BR", { sensitivity: "base" })
    );
  });

function presets() {
  $("pcats").textContent = "";
  Object.keys(PRE).forEach((c) => {
    const b = document.createElement("button");
    b.textContent = c;
    b.setAttribute("aria-pressed", c === pc);
    b.addEventListener("click", () => {
      pc = c;
      presets();
    });
    $("pcats").append(b);
  });
  const g = $("presets");
  g.textContent = "";
  (pc === "Pros" ? ordenarPros(PRE.Pros) : PRE[pc]).forEach(
    ([n, sub, v, pais]) => {
      const S = typeof v === "string" ? parseCode(v) : { ...DEF, ...v };
      const b = document.createElement("button");
      const c = document.createElement("canvas");
      c.width = 56;
      c.height = 56;
      paint(
        c,
        S,
        typeof v === "string" && (S.ol > 8 || S.oo > 20 || S.il > 10) ? 1 : 2,
      );
      const sp = document.createElement("span");
      sp.textContent = n;
      if (pais) {
        sp.insertAdjacentHTML("afterbegin", bandeira(pais));
        b.title = n + " · " + (BANDEIRAS[pais] || ["?"])[0];
      }
      b.append(c, sp);
      if (sub) {
        const sm = document.createElement("small");
        sm.textContent = sub;
        b.append(sm);
      }
      b.addEventListener("click", () => {
        if (typeof v === "string") load(v, n);
        else {
          M = { ...DEF, ...v, raw: "" };
          sync();
          BJ.toast("Mira " + n + " carregada", 1400);
        }
      });
      g.append(b);
    },
  );
  $("pnote").textContent = NOTES[pc] || "";
}
presets();

// Abre com a mira do TenZ, ou com a mira enviada pela Comunidade (?mira=CÓDIGO)
{
  const daComunidade = new URLSearchParams(location.search).get("mira");
  if (daComunidade && parseCode(daComunidade))
    load(daComunidade, "da Comunidade");
  else load(PRE.Pros[0][2]);
}
