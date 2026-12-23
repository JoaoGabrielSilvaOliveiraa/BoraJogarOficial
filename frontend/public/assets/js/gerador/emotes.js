/* =============================================================
   GERADOR LoL · ARTES COM EMOTES
   Montador de caras e lista de artes com emoji para o lobby.
   ============================================================= */

// ===== Artes com emotes =====
const EMO = [
  [
    "Caras",
    [
      "👁👄👁",
      "👁 👃 👁",
      "👁‍🗨👄👁‍🗨",
      "( ͡👁 ͜ʖ ͡👁)",
      "(👁 ‿ 👁)",
      "ᕦ(👁‿👁)ᕤ",
      "(👁_👁)",
      "👀👄👀",
      "😐👍",
      "🤨🫵",
      "🙂‍↕️🙂‍↕️",
      "🫥",
      "🗿",
      "😶‍🌫️",
      "(•_•) ( •_•)>⌐■-■ (⌐■_■)",
    ],
  ],
  [
    "Reações",
    [
      "🍿👀",
      "🤨📸",
      "✋😮🤚",
      "🤏😐",
      "🧠❌",
      "🤌🤌🤌",
      "😂🫵",
      "💀💀💀",
      "🫠🫠",
      "😭😭😭",
      "🗿🍷",
      "🐸☕",
      "🌚🌝",
      "😤🔥",
      "🙏😔",
    ],
  ],
  [
    "Cenas",
    [
      "🤡👉🪞",
      "🚶‍♂️🚪 (saindo da conversa)",
      "🏃💨💨",
      "🧍🧍🧍🧍‍♂️ fila do suporte",
      "🐒🍌 meu time",
      "🦆 quack",
      "🦧📱 eu lendo o chat",
      "🐌🏁",
      "🧙‍♂️✨ outplay",
      "🛌💤 meu jungle",
      "🫡🪖 se apresentando",
      "📉📉📉 meu elo",
      "🎪🤹 time inimigo",
      "🧹🧹🧹 varrida",
      "🐉🔥 Bora Jogar",
    ],
  ],
  [
    "Espiando e mesas",
    [
      "┬┴┬┴┤(👁_├┬┴┬┴",
      "┬┴┬┴┤ ͜ʖ ͡°) ├┬┴┬┴",
      "(╯👁□👁)╯︵ ┻━┻",
      "┬─┬ノ(👁_👁ノ)",
      "(ノಠ益ಠ)ノ彡┻━┻",
      "(☞ﾟヮﾟ)☞ 👁👄👁 ☜(ﾟヮﾟ☜)",
      "ʕ👁ᴥ👁ʔ",
      "(っ👁‿👁)っ ❤️",
      "¯\\_(👁👄👁)_/¯",
      "(⌐■_■)👌",
    ],
  ],
  [
    "Trash talk",
    [
      "🗑️👁👄👁 achei o lixo",
      "🤡👉 você",
      "🫵😹 essa foi boa",
      "🐌💨 rotação de lesma",
      "⚰️🕯️ RIP sua lane",
      "📉 você 📈 eu",
      "🧂🧂 chora no sal",
      "🎯❌ errou de novo?",
      "🧹🧹🧹 varrida limpa",
      "🤖 bot detectado",
    ],
  ],
  [
    "Com texto",
    [
      "👁👄👁 quem perguntou?",
      "👁👄👁 ok e daí",
      "🤨🫵 você jogou isso?",
      "🍿👀 o show vai começar",
      "🗿 nem ligo",
      "🤡👉🪞 eu escolhendo esse campeão",
      "🧠❌ minha build",
      "🐸☕ não é da minha conta mas...",
      "😐👍 entendi nada",
      "🫡 missão cumprida",
    ],
  ],
];
const FE = [
    "👁",
    "👀",
    "👁‍🗨",
    "😑",
    "ಠ",
    "ʘ",
    "•",
    "°",
    "■",
    "-",
    "^",
    "♥",
    "💀",
  ],
  FM = ["👄", "👅", "‿", "_", "▽", "益", "ʖ", "o", "□", "〰️", "ω", "3"],
  FF = ["nenhum", "( )", "ᕦ( )ᕤ", "ʕ ʔ", "(╯ )╯︵ ┻━┻", "(っ )っ", "┬┴┤( ├┬┴"],
  FX = ["nada", "🔥", "✨", "💀", "❤️", "👍", "🫵", "🍿", "💧"];
const fill = (id, a) => {
  $(id).innerHTML = a
    .map((x, i) => '<option value="' + i + '">' + x + "</option>")
    .join("");
};
fill("fe", FE);
fill("fm", FM);
fill("ff", FF);
fill("fxt", FX);
function face() {
  const e = FE[$("fe").value],
    m = FM[$("fm").value],
    f = FF[$("ff").value],
    x = FX[$("fxt").value];
  const sp = /[\u{1F300}-\u{1FAFF}]/u.test(e) ? "" : "";
  let c = e + sp + m + sp + e;
  if (f === "┬┴┤( ├┬┴") c = "┬┴┬┴┤(" + e + m + "├┬┴┬┴";
  else if (f !== "nenhum") {
    const i = f.indexOf("( ") >= 0 ? f.indexOf("( ") + 1 : f.indexOf(" ");
    c = i > 0 ? f.slice(0, i) + c + f.slice(i + 1) : c;
  }
  if (x !== "nada") c = c + " " + x;
  return c;
}
function renderF() {
  $("fout").textContent = face();
}
["fe", "fm", "ff", "fxt"].forEach((i) =>
  $(i).addEventListener("input", renderF),
);
$("frand").addEventListener("click", () => {
  [
    ["fe", FE],
    ["fm", FM],
    ["ff", FF],
    ["fxt", FX],
  ].forEach(([i, a]) => ($(i).value = Math.floor(Math.random() * a.length)));
  renderF();
  const b = $("fout").parentElement;
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
});
$("fcopy").addEventListener("click", async () => {
  const b = $("fcopy"),
    m = $("fout").textContent;
  try {
    await navigator.clipboard.writeText(m);
  } catch (e) {}
  b.textContent = "Copiado!";
  b.classList.add("ok");
  setTimeout(() => {
    b.textContent = "Copiar";
    b.classList.remove("ok");
  }, 1500);
});
renderF();
let ec = 0;
function renderE() {
  $("ecats").innerHTML = "";
  EMO.forEach(([n], i) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.setAttribute("aria-pressed", i === ec);
    b.addEventListener("click", () => {
      ec = i;
      renderE();
    });
    $("ecats").append(b);
  });
  const ul = $("elist");
  ul.innerHTML = "";
  EMO[ec][1].forEach((t) => {
    const li = document.createElement("li"),
      sp = document.createElement("span");
    sp.textContent = t;
    sp.style.fontSize = "18px";
    li.append(sp, copyBtn(t));
    ul.append(li);
  });
}
renderE();
