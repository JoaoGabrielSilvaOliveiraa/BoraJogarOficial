/* =============================================================
   GERADOR LoL · CHATS RÁPIDOS E DICAS
   Frases para lobby e pós-jogo, carinhas e as abas da seção do LoL.
   ============================================================= */

// ===== Zoeira no LoL =====
const LCAT = [
  [
    "Seleção de campeões",
    [
      "{champ}? confia, eu sei jogar... acho",
      "quem pegar jungle me ama, quem não pegar me deve um dragão",
      "se perder a lane a culpa é do jungle, já aviso",
      "primeira vez de {champ}, sejam gentis kkkk",
      "dodge não, a gente vira no late",
      "alguém aí sabe o que é ward?",
      "4 mid e 1 sup forçado. composição perfeita",
      "{nick} pegou {champ}, já posso abrir o ff?",
      "relaxa que o smurf chegou (mentira, sou ferro)",
      "bora jogar? BORA JOGAR!",
    ],
  ],
  [
    "Ganhamos",
    [
      "gg ez... brincadeira, gg wp",
      "{nick} carregou, eu só assisti",
      "obrigado pelo dragão, time inimigo s2",
      "{champ} tá quebrado ou eu que sou bom?",
      "gg, foi mais fácil que o tutorial",
      "valeu pela partida, voltem sempre",
      "honra no {nick} que ele merece",
      "jungle diff (o nosso, claro)",
    ],
  ],
  [
    "Perdemos",
    [
      "gg, perdemos com estilo pelo menos",
      "foi o lag. claramente o lag",
      "próxima eu pego {champ} de verdade",
      "o importante é que a gente se divertiu (não)",
      "o ff 15 foi a melhor jogada da partida",
      "culpa do jungle, como sempre kkkk",
      "gg wp, vocês jogaram demais",
    ],
  ],
  [
    "Zoar o inimigo",
    [
      "{nick}, sua tela ficou mais cinza que colorida",
      "{nick}, 10 cs aos 20 minutos é recorde?",
      "{nick}, o seu jungle te esqueceu?",
      "{nick}, a torre mandou um oi",
      "{nick}, cadê o flash?",
      "{nick}, obrigado pelo ouro grátis",
      "achei que o {champ} era bot",
      "{nick} morreu mais que minion de lane",
      "a torre mandou um abraço, {nick}",
      "{nick}, ward custa 0 de ouro, sabia?",
      "{nick} no {champ} é minha build favorita: ouro fácil",
    ],
  ],
  [
    "Elogiar",
    [
      "{nick}, que {champ} absurdo, respeito",
      "gg {nick}, jogou muito",
      "time incrível, bora de novo?",
      "honrei geral, valeu demais",
      "{nick} no {champ} é outro nível",
    ],
  ],
];
const KAO = [
  "( ͡° ͜ʖ ͡°)",
  "¯\\_(ツ)_/¯",
  "(╯°□°)╯︵ ┻━┻",
  "┬─┬ノ( º _ ºノ)",
  "ಠ_ಠ",
  "(⌐■_■)",
  "ᕦ(ò_óˇ)ᕤ",
  "(☞ﾟヮﾟ)☞",
  "ʕ•ᴥ•ʔ",
  "(ง •̀_•́)ง",
  "(｡•́︿•̀｡)",
  "✌(◕‿-)✌",
  "(ノಠ益ಠ)ノ彡┻━┻",
  "(•_•)",
];
let lc = 0,
  lcur = "";
function fillP(t) {
  const n = $("lnick").value.trim() || "mano",
    c = $("lchamp").value.trim() || "esse campeão";
  return t.replaceAll("{nick}", n).replaceAll("{champ}", c);
}
function withKao(t) {
  return $("lkao").checked
    ? t +
        " " +
        KAO[
          Math.abs([...t].reduce((a, ch) => a + ch.charCodeAt(0), 0)) %
            KAO.length
        ]
    : t;
}
function showMeme(t, anim) {
  lcur = t;
  const s = $("ltxt");
  s.textContent = withKao(fillP(t));
  $("lcount").textContent = [...s.textContent].length + " caracteres";
  if (anim) {
    const b = $("lbub");
    b.classList.remove("pop");
    void b.offsetWidth;
    b.classList.add("pop");
  }
}
function renderL() {
  $("lcats").innerHTML = "";
  LCAT.forEach(([n], i) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.setAttribute("aria-pressed", i === lc);
    b.addEventListener("click", () => {
      lc = i;
      renderL();
      rand();
    });
    $("lcats").append(b);
  });
  const ul = $("lplist");
  ul.innerHTML = "";
  LCAT[lc][1].forEach((t) => {
    const li = document.createElement("li"),
      sp = document.createElement("span"),
      txt = withKao(fillP(t));
    sp.textContent = txt;
    li.append(sp, copyBtn(txt));
    ul.append(li);
  });
  if (lcur) showMeme(lcur, false);
}
function rand() {
  const L = LCAT[lc][1];
  let t;
  do {
    t = L[Math.floor(Math.random() * L.length)];
  } while (L.length > 1 && t === lcur);
  showMeme(t, true);
}
["lnick", "lchamp", "lkao"].forEach((i) =>
  $(i).addEventListener("input", renderL),
);
$("lrand").addEventListener("click", rand);
$("lcopy").addEventListener("click", async () => {
  const b = $("lcopy"),
    m = $("ltxt").textContent;
  try {
    await navigator.clipboard.writeText(m);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = m;
    document.body.append(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    ta.remove();
  }
  b.textContent = "Copiado!";
  b.classList.add("ok");
  setTimeout(() => {
    b.textContent = "Copiar";
    b.classList.remove("ok");
  }, 1500);
});
KAO.forEach((k) => {
  const b = document.createElement("button");
  b.textContent = k;
  b.title = "Copiar";
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(k);
    } catch (e) {}
    b.classList.add("ok");
    setTimeout(() => b.classList.remove("ok"), 1200);
  });
  $("kaos").append(b);
});
const LP = {
  asc: "l-asc",
  priv: "l-asc",
  emo: "l-emo",
  meme: "l-meme",
  tips: "l-tips",
};
document.querySelectorAll(".lol-tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll(".lol-tabs button")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    ["l-asc", "l-emo", "l-meme", "l-tips"].forEach((id) =>
      $(id).classList.toggle("hide", LP[b.dataset.l] !== id),
    );
    lpriv = b.dataset.l === "priv";
    renderLA();
    document.querySelectorAll("#lol .rv").forEach((x) => x.classList.add("in"));
  }),
);
renderL();
showMeme(LCAT[0][1][0], false);
