/* =============================================================
   NÚCLEO · EFEITOS VISUAIS
   Confete e chuva de emoji (BJ.burst, BJ.rain), telão dos segredos
   (BJ.announce), clarão (BJ.flash), tremida (BJ.shake) e o cartão
   "segredo descoberto" (BJ.segredo).
   ============================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = document.documentElement;
  const still = BJ.still;

  // ---------- confete, faíscas e chuva de emoji ----------
  // O canvas usa a resolução real da tela (devicePixelRatio), assim nada fica embaçado com zoom do Windows.
  const fx = $("fx"),
    fc = fx.getContext("2d");
  let P = [],
    run = false,
    FD = 1;
  const fxs = () => {
    FD = Math.min(devicePixelRatio || 1, 2);
    fx.width = innerWidth * FD;
    fx.height = innerHeight * FD;
    fc.setTransform(FD, 0, 0, FD, 0, 0);
  };
  fxs();
  addEventListener("resize", fxs);
  // emoji desenhado uma vez numa imagem nítida e reaproveitado (bem mais leve que fillText a cada quadro)
  const EMO = new Map();
  const emoji = (t) => {
    if (!EMO.has(t)) {
      const s = 64,
        c = document.createElement("canvas");
      c.width = c.height = s;
      const x = c.getContext("2d");
      x.font =
        s * 0.8 +
        "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(t, s / 2, s / 2 + 3);
      EMO.set(t, c);
    }
    return EMO.get(t);
  };
  function estrela(x, y, r) {
    fc.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        d = i % 2 ? r * 0.28 : r;
      fc.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    fc.closePath();
    fc.fill();
  }
  function step() {
    if (BJ.timeStopped) return void requestAnimationFrame(step);
    fc.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter((p) => p.l-- > 0);
    for (const p of P) {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      const vida = Math.min(1, p.l / 25);
      if (p.k === "emoji") {
        p.f += 0.05;
        p.x += Math.sin(p.f) * 0.6; // balança enquanto cai
        fc.globalAlpha = vida * Math.min(1, (p.y + 40) / 80);
        fc.save();
        fc.translate(p.x, p.y);
        fc.rotate(Math.sin(p.f) * 0.25);
        fc.drawImage(emoji(p.t), -p.s / 2, -p.s / 2, p.s, p.s);
        fc.restore();
        continue;
      }
      p.vy += p.k === "faisca" ? 0.05 : 0.16;
      p.vx *= 0.985;
      fc.globalAlpha = vida;
      fc.fillStyle = p.c;
      if (p.k === "faisca") {
        estrela(p.x, p.y, p.s * (0.6 + 0.4 * Math.sin(p.l * 0.4)));
      } else {
        // papelzinho girando em 3D (achata e vira)
        fc.save();
        fc.translate(p.x, p.y);
        fc.rotate(p.r);
        fc.scale(1, Math.cos(p.r * 1.7));
        fc.fillRect(-p.s / 2, -p.s / 3, p.s, (p.s * 2) / 3);
        fc.restore();
      }
    }
    fc.globalAlpha = 1;
    if (P.length) requestAnimationFrame(step);
    else {
      run = false;
      fc.clearRect(0, 0, innerWidth, innerHeight);
    }
  }
  const go = () => {
    if (!run) {
      run = true;
      requestAnimationFrame(step);
    }
  };
  const GOLD = ["#f2c14e", "#fff3cf", "#c98f2a", "#ffd86b"];
  BJ.burst = (n, cols, x, y) => {
    if (still) return;
    cols = cols || GOLD;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        v = 3 + Math.random() * 8,
        faisca = i % 4 === 0;
      P.push({
        k: faisca ? "faisca" : "papel",
        x: x ?? innerWidth / 2,
        y: y ?? innerHeight / 2,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 4,
        l: 70 + Math.random() * 60,
        c: cols[i % cols.length],
        s: faisca ? 3 + Math.random() * 4 : 5 + Math.random() * 6,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
      });
    }
    go();
  };
  BJ.rain = (t, n) => {
    if (still) return;
    for (let i = 0; i < n; i++)
      P.push({
        k: "emoji",
        x: Math.random() * innerWidth,
        y: -40 - Math.random() * 400,
        vx: 0,
        vy: 2.2 + Math.random() * 2.8,
        l: 260,
        t,
        s: 22 + Math.random() * 18,
        r: 0,
        vr: 0,
        f: Math.random() * 6,
      });
    go();
  };

  // ---------- telão dos segredos (ACE, PENTAKILL...) ----------
  // Letras entram uma por uma, um brilho passa por cima e uma onda se espalha. Tudo nítido, sem desfoque.
  const A = $("ann");
  let annT;
  BJ.announce = (w, sub, cor) => {
    clearTimeout(annT);
    A.innerHTML = "";
    A.style.setProperty("--cor", cor || "#f2c14e");
    const box = document.createElement("div");
    box.className = "ann-box";
    const onda = document.createElement("i");
    onda.className = "ann-onda";
    const b = document.createElement("b");
    b.setAttribute("data-t", w);
    [...w].forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.setProperty("--i", i);
      b.append(s);
    });
    box.append(onda, b);
    if (sub) {
      const p = document.createElement("small");
      p.textContent = sub;
      box.append(p);
    }
    A.append(box);
    annT = setTimeout(() => (A.innerHTML = ""), 2600);
  };
  // clarão rápido na tela inteira
  BJ.flash = (cor) => {
    if (still) return;
    const f = document.createElement("div");
    f.className = "bj-flash";
    f.style.setProperty("--cor", cor || "#fff3cf");
    document.body.append(f);
    setTimeout(() => f.remove(), 700);
  };

  // ---------- cartão "segredo encontrado" (conta quantos a pessoa já achou) ----------
  const TOTAL_SEGREDOS = 26;
  let achados = [];
  const ready = Promise.resolve().then(async () => {
    const user = await BJ.conta;
    try {
      if (user) {
        const r = await BJ.fetch("/api/achievements");
        achados = (await r.json()).found;
      } else achados = JSON.parse(localStorage.getItem("bj-segredos") || "[]");
    } catch {
      achados = [];
    }
    if (!Array.isArray(achados)) achados = [];
    notify();
    return user;
  });
  function notify() {
    window.dispatchEvent(
      new CustomEvent("btg-progress", { detail: [...achados] }),
    );
  }
  const CARD = document.createElement("div");
  CARD.id = "segredo";
  CARD.setAttribute("role", "status");
  CARD.setAttribute("aria-live", "polite");
  document.body.append(CARD);
  let cardT, masterT;
  BJ.clearEggEffects = () => {
    clearTimeout(annT);
    clearTimeout(cardT);
    clearTimeout(masterT);
    P = [];
    fc.clearRect(0, 0, innerWidth, innerHeight);
    A.replaceChildren();
    CARD.classList.remove("on", "novo");
    H.classList.remove("lenda", "lag", "shake");
    $("dragon")?.classList.remove("red", "roar");
    document
      .querySelectorAll(".bj-efeito,.bj-flash")
      .forEach((el) => el.remove());
  };
  // Serialize writes, not animations. A counter can arrive while the
  // server is still recording its prerequisite on a slow connection.
  let pending = Promise.resolve();
  async function save(id) {
    const user = await ready;
    const novo = !achados.includes(id);
    if (novo) {
      achados.push(id);
      try {
        if (user) {
          const r = await BJ.fetch("/api/achievements", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ secret: id }),
            keepalive: true,
          });
          if (!r.ok) throw Error();
        } else localStorage.setItem("bj-segredos", JSON.stringify(achados));
        notify();
      } catch (e) {
        achados = achados.filter((x) => x !== id);
        BJ.toast("Não foi possível salvar. Tente outra vez.");
        return;
      }
    }
    return novo;
  }
  BJ.segredo = async (id, icone, titulo, texto, { silent, showAfter } = {}) => {
    const signal = BJ.eggSignal;
    const task = pending.then(() => save(id));
    pending = task.catch(() => {});
    const novo = await task;
    if (silent || novo === undefined) return;
    if (showAfter && (await showAfter) === false) return;
    if (signal?.aborted || BJ.eggSignal !== signal) return;
    const n = Math.min(achados.length, TOTAL_SEGREDOS);
    CARD.innerHTML = "";
    const ic = document.createElement("span");
    ic.className = "sg-ic";
    ic.textContent = icone;
    const tx = document.createElement("div");
    const top = document.createElement("em");
    top.textContent = novo ? "🔓 Segredo descoberto!" : "Segredo";
    const h = document.createElement("strong");
    h.textContent = titulo;
    const p = document.createElement("span");
    p.textContent = texto;
    const barra = document.createElement("i");
    barra.className = "sg-barra";
    barra.style.setProperty("--p", n / TOTAL_SEGREDOS);
    const conta = document.createElement("small");
    conta.textContent =
      n +
      " de " +
      TOTAL_SEGREDOS +
      " encontrados" +
      (n === TOTAL_SEGREDOS ? " · Mestre dos segredos! 👑" : "");
    tx.append(top, h, p, barra, conta);
    CARD.append(ic, tx);
    CARD.classList.remove("on", "novo");
    void CARD.offsetWidth;
    CARD.classList.add("on");
    if (novo) CARD.classList.add("novo");
    clearTimeout(cardT);
    cardT = setTimeout(() => CARD.classList.remove("on"), 4200);
    if (novo && n === TOTAL_SEGREDOS)
      masterT = setTimeout(() => {
        BJ.announce(
          "MESTRE",
          "Você achou todos os segredos do Reino",
          "#f2c14e",
        );
        BJ.burst(220);
        BJ.rain("👑", 30);
      }, 900);
  };

  // tremidinha na tela
  BJ.shake = () => {
    if (still) return;
    H.classList.remove("shake");
    void H.offsetWidth;
    H.classList.add("shake");
    setTimeout(() => H.classList.remove("shake"), 600);
  };
})();
