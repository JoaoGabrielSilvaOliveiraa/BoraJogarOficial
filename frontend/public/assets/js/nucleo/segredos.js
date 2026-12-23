/* =============================================================
   NÚCLEO · SEGREDOS (easter eggs)
   Dragão (5 cliques), palavras digitadas (gg, ace, penta, spike...),
   Konami code, AFK, título da aba e a mensagem no console.
   Para criar um segredo: adicione em EG e aumente TOTAL_SEGREDOS
   no efeitos.js.
   ============================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = document.documentElement;
  const still = BJ.still;

  // Every entry point (including the mobile form) must claim the same slot.
  // Timings include delayed effects such as the second half of Spike.
  const durations = {
    spike: 7200,
    konami: 6000,
    creeper: 3900,
    dragao: 4700,
    ward: 3100,
    estrela: 4400,
    jeen: 4400,
    bora: 4400,
    rion: 4400,
    "-20": 4400,
    zumbi: 4400,
    gank: 4400,
    quack: 4400,
    nerf: 4400,
  };
  const isClock = (id) => id === "dio" || id === "zawarudo";
  let active;
  function later(fn, delay) {
    const run = active;
    const timer = setTimeout(() => {
      run.timers.delete(timer);
      if (active === run) fn();
    }, delay);
    run.timers.add(timer);
  }
  function release(run, cancelled = false) {
    if (!run || active !== run) return;
    active = null;
    for (const timer of run.timers) clearTimeout(timer);
    if (cancelled) {
      run.controller.abort();
      BJ.stopSounds();
      BJ.clearEggEffects();
    }
    buf = "";
    ki = 0;
  }
  function settle(run) {
    if (active !== run) return;
    if (BJ.clipPlaying()) return later(() => settle(run), 100);
    later(() => release(run), 300);
  }
  function claim(id) {
    if (active) {
      if (!isClock(id) && id !== "afk" && active.counter) active.counter();
      return false;
    }
    const run = { controller: new AbortController(), timers: new Set() };
    active = run;
    BJ.eggSignal = run.controller.signal;
    BJ.clearEggEffects();
    later(() => release(run, true), 25000);
    if (!isClock(id)) later(() => settle(run), durations[id] ?? 2700);
    return true;
  }
  const cancel = () => release(active, true);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") cancel();
  });
  addEventListener("pagehide", cancel);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancel();
  });

  // ---------- segredo do dragão: clique 5x nele (home e gerador) ----------
  {
    const dr = $("dragon");
    if (dr) {
      let dc = 0,
        dt;
      dr.style.pointerEvents = "auto";
      dr.querySelectorAll("img").forEach((img) => (img.draggable = false)); // evita arrastar sem querer
      dr.addEventListener("click", (e) => {
        dc++;
        clearTimeout(dt);
        dt = setTimeout(() => (dc = 0), 1500);
        if (dc < 5 && active) return;
        if (dc === 5) {
          dc = 0;
          if (!claim("dragao")) return;
        }
        dr.classList.remove("roar");
        void dr.offsetWidth;
        dr.classList.add("roar");
        if (dc) {
          BJ.sfx("growl", dc);
          return;
        }
        dr.classList.add("red");
        BJ.cue("dragao");
        BJ.shake();
        BJ.burst(
          120,
          ["#ff3b3b", "#ff5a3c", "#ffb703", "#f2c14e"],
          e.clientX,
          e.clientY,
        );
        later(() => BJ.rain("🔥", 30), 250);
        BJ.flash("#ff5a3c");
        BJ.announce("RAAAWR", "você acordou o dragão", "#ff7a45");
        BJ.segredo(
          "dragao",
          "🐉",
          "O dragão acordou",
          "Cinco cliques e ele perdeu a paciência.",
        );
        later(() => dr.classList.remove("red"), 4000);
      });
    }
  }

  // ---------- easter eggs: digite as palavras fora dos campos de texto ----------
  // Cada segredo: efeito + cartão BJ.segredo(id, ícone, título, texto). Se criar um novo, aumente TOTAL_SEGREDOS.
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  // elemento temporário na tela (some sozinho)
  const efeito = (classe, html, ms, estilo) => {
    if (still) return null;
    const d = document.createElement("div");
    d.className = "bj-efeito " + classe;
    d.setAttribute("aria-hidden", "true");
    if (html) d.innerHTML = html;
    if (estilo) for (const k in estilo) d.style.setProperty(k, estilo[k]);
    document.body.append(d);
    setTimeout(() => d.remove(), ms);
    return d;
  };
  let stars = 0;
  $("egg-star")?.addEventListener("click", () => {
    stars = (stars + 1) % 3;
    if (stars && active) return;
    if (stars) return BJ.toast(stars === 1 ? "Hmm… ✦" : "De novo… ✦✦", 1200);
    if (!claim("estrela")) return;
    BJ.cue("estrela");
    BJ.rain("⭐", 35);
    BJ.segredo(
      "estrela",
      "⭐",
      "Estrela do rodapé",
      "Digite gg, ace, penta, -20 ou bora fora dos campos.",
    );
  });
  // Keep the original Dio achievement and use the same time-stop sequence on all pages.
  function stopTime(fromNick) {
    const run = active;
    const start = performance.now();
    const clip = BJ.cue("zawarudo");
    clip?.addEventListener(
      "error",
      () => {
        if (active === run && !run.roller) BJ.cue("dio");
      },
      { once: true },
    );
    const sequence = import("./tempo.js")
      .then(() => {
        if (active !== run) return;
        return BJ.stopTime(clip, start, run.controller.signal, (enable) => {
          run.counter =
            enable &&
            (() => {
              run.counter = null;
              run.roller = true;
              const next = BJ.cue("roadroller");
              enable(next);
              BJ.segredo(
                "roadroller",
                "🚧",
                "ROAD ROLLER DA!",
                "Você achou que podia se mover no meu tempo parado?",
                { showAfter: sequence },
              );
            });
        });
      })
      .catch(() => {
        if (active === run) BJ.announce("ZA WARUDO!", "O tempo parou.");
      })
      .finally(() => {
        run.counter = null;
        settle(run);
      });
    if (fromNick) {
      BJ.rain("⭐", 24);
      BJ.segredo("dio", "⭐", "Dio entrou na call!", "Quem vai de duo?", {
        silent: true,
      });
    }
    BJ.segredo(
      "zawarudo",
      "🕰️",
      "ZA WARUDO!",
      "O tempo parou. E o Dio continua na call.",
      { showAfter: sequence.then(() => !run.roller) },
    );
  }
  const actions = {
    dio: () => stopTime(true),
    zawarudo: () => stopTime(false),
    jeen: () => {
      BJ.cue("jeen");
      BJ.rain("🌙", 24);
      BJ.segredo("jeen", "🌙", "Jeen entrou na call!", "O trio se reuniu.");
    },
    gg: () => {
      BJ.cue("gg");
      BJ.announce("GG WP", "jogou muito");
      BJ.burst(90);
      BJ.segredo(
        "gg",
        "🏆",
        "GG WP",
        "Boa partida! Aqui no Reino todo mundo diz GG.",
      );
    },
    ace: () => {
      BJ.cue("ace");
      BJ.flash("#f2c14e");
      BJ.announce("ACE", "5 abates · 1 lenda");
      BJ.burst(140);
      BJ.segredo("ace", "💀", "ACE", "Limpou o time inteiro sozinho.");
    },
    penta: () => {
      BJ.cue("penta");
      BJ.flash("#ff5a3c");
      BJ.announce("PENTAKILL", "ninguém segura", "#ff7a45");
      BJ.burst(180, ["#ff5a3c", "#ffb703", "#f2c14e", "#fff3cf"]);
      BJ.shake();
      BJ.segredo("penta", "⚔️", "PENTAKILL", "Cinco abates seguidos no Rift.");
    },
    clutch: () => {
      BJ.cue("clutch");
      BJ.announce("CLUTCH", "1 contra 5 · e ganhou", "#9fd0ff");
      BJ.burst(80, ["#cfe3ff", "#9fd0ff", "#fff3cf"]);
      BJ.segredo("clutch", "🧊", "CLUTCH", "Sangue frio no último round.");
    },
    bora: () => {
      BJ.cue("bora");
      BJ.shake();
      BJ.announce("BORA JOGAR!", "o dragão ouviu");
      BJ.rain("🐉", 28);
      BJ.segredo("bora", "🐉", "Bora jogar!", "O grito de guerra do Reino.");
    },
    rion: () => {
      BJ.cue("rion");
      BJ.announce("RION", "fundador do Reino");
      BJ.rain("👑", 32);
      BJ.burst(100);
      BJ.segredo(
        "rion",
        "👑",
        "O fundador",
        "O Rion está entre nós. Respeita!",
      );
    },
    "-20": () => {
      BJ.cue("menos20");
      efeito("ef-cinza", "", 2600);
      BJ.rain("📉", 40);
      BJ.announce("-20", "entregue com sucesso", "#ff6b6b");
      BJ.segredo(
        "menos20",
        "📉",
        "-20 RR / PDL",
        "Faz parte. Próxima é vitória.",
      );
    },
    ff: () => {
      BJ.cue("ff");
      BJ.announce("NO FF", "bora virar", "#7ee08a");
      BJ.segredo(
        "ff",
        "💪",
        "Aqui ninguém dá FF",
        "Jogo só acaba quando o Nexus cai.",
      );
    },
    baron: () => {
      BJ.cue("baron");
      BJ.flash("#a855f7");
      efeito("ef-roxo", "", 2400);
      BJ.burst(90, ["#a855f7", "#c084fc", "#f2c14e"]);
      BJ.segredo("baron", "🟣", "Barão roubado!", "Obrigado pelo buff kkkk");
    },
    ward: () => {
      BJ.cue("ward");
      // a tela escurece e só a área em volta do mouse fica visível, como uma sentinela
      efeito("ef-visao", "", 3000, {
        "--x": mouse.x + "px",
        "--y": mouse.y + "px",
      });
      BJ.segredo("ward", "👁️", "Sentinela colocada", "Agora a gente te vê…");
    },
    spike: () => {
      BJ.cue("spike");
      BJ.segredo(
        "spike",
        "💣",
        "Spike plantada!",
        "Tem 4 segundos pra desarmar…",
      );
      const hud = efeito("ef-spike", "<span>💣</span><b>4.0</b>", 4700);
      const t0 = performance.now();
      let n = 0;
      const tick = () => {
        if (n >= 14) return;
        BJ.sfx("beep");
        n++;
        later(tick, Math.max(90, 480 - n * 32));
      };
      tick();
      if (hud) {
        const b = hud.querySelector("b");
        const conta = () => {
          const r = Math.max(0, 4.5 - (performance.now() - t0) / 1000);
          b.textContent = r.toFixed(1);
          if (r > 0 && hud.isConnected) requestAnimationFrame(conta);
        };
        conta();
      }
      later(() => {
        BJ.sfx("boom");
        BJ.flash("#ffb703");
        BJ.shake();
        BJ.burst(140, ["#ff5a3c", "#ffb703", "#fff3cf"]);
        BJ.announce("BOOM", "ninguém desarmou kkkk", "#ff7a45");
      }, 4500);
    },
    zumbi: () => {
      BJ.cue("zumbi");
      efeito("ef-verde", "", 2600);
      BJ.rain("🧟", 30);
      BJ.segredo("zumbi", "🧟", "Knox Event!", "Corre pro Project Zomboid.");
    },
    creeper: () => {
      BJ.cue("creeper");
      efeito("ef-creeper", "", 1300);
      later(() => {
        BJ.sfx("boom");
        BJ.flash("#9be37f");
        BJ.shake();
        BJ.burst(120, ["#4caf50", "#2e7d32", "#a5d6a7"]);
        BJ.segredo(
          "creeper",
          "💥",
          "Sssss… BOOM!",
          "Aquele creeper estava atrás de você.",
        );
      }, 1200);
    },
    headshot: () => {
      BJ.cue("headshot");
      // marcador de acerto onde está o mouse
      efeito(
        "ef-hs",
        '<i class="hs-x"></i><i class="hs-x b"></i><span>HEADSHOT</span>',
        1400,
        {
          left: mouse.x + "px",
          top: mouse.y + "px",
        },
      );
      BJ.burst(40, ["#ff3b3b", "#fff3cf"], mouse.x, mouse.y);
      BJ.segredo("headshot", "🎯", "Headshot!", "Mira de pro, hein?");
    },
    gank: () => {
      BJ.cue("gank");
      efeito("ef-gank", "<span>🌲</span>", 1400);
      BJ.rain("🌲", 20);
      BJ.segredo("gank", "🌲", "Gank chegando!", "Cadê o jungle??");
    },
    lag: () => {
      BJ.cue("lag");
      H.classList.add("lag");
      later(() => H.classList.remove("lag"), 1800);
      efeito("ef-ping", "📶 <b>999 ms</b>", 2200);
      BJ.segredo("lag", "📶", "Ping 999", "Não foi skill issue, foi o lag.");
    },
    quack: () => {
      BJ.cue("quack");
      BJ.rain("🦆", 30);
      BJ.announce("QUACK", "a mira Pato aprova", "#ffd86b");
      BJ.segredo(
        "quack",
        "🦆",
        "Quack!",
        "Tem uma mira Pato escondida nas Zoeiras do CS2…",
      );
    },
    nerf: () => {
      BJ.cue("nerf");
      BJ.rain("🔧", 25);
      BJ.announce("NERFADO", "patch 99.9", "#9fb3c8");
      BJ.segredo("nerf", "🔧", "Nerfa isso aí", "Riot, por favor…");
    },
  };
  const EG = Object.fromEntries(
    Object.entries(actions).map(([id, action]) => [
      id,
      () => {
        if (!claim(id)) return;
        try {
          action();
        } catch (error) {
          cancel();
          throw error;
        }
      },
    ]),
  );
  let buf = "";
  addEventListener("keydown", (e) => {
    if (
      e.target.closest?.("input,textarea,select,[contenteditable]") ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    ) {
      buf = "";
      return;
    }
    if (e.key.length !== 1 || e.repeat) return;
    if (e.key === " " && buf.endsWith("za")) {
      if (e.target === document.body) e.preventDefault();
      return;
    }
    buf = (buf + e.key.toLowerCase()).slice(-12);
    for (const k in EG)
      if (buf.endsWith(k)) {
        EG[k]();
        buf = "";
        break;
      }
  });
  BJ.eggs = EG;
  const KO = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ];
  let ki = 0;
  addEventListener("keydown", (e) => {
    if (e.target.closest?.("input,textarea,select,[contenteditable]")) {
      ki = 0;
      return;
    }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    ki = k === KO[ki] ? ki + 1 : k === KO[0] ? 1 : 0;
    if (ki === KO.length) {
      ki = 0;
      if (!claim("konami")) return;
      BJ.cue("konami");
      BJ.flash("#fff3cf");
      BJ.announce("LENDA", "modo lenda desbloqueado");
      BJ.burst(220);
      BJ.rain("✨", 40);
      H.classList.add("lenda");
      later(() => H.classList.remove("lenda"), 6000);
      BJ.segredo(
        "konami",
        "✨",
        "Modo Lenda",
        "↑↑↓↓←→←→BA: o código mais clássico dos games.",
      );
    }
  });
  let idle;
  const resetIdle = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (document.hidden || !claim("afk")) return;
      BJ.cue("afk");
      BJ.segredo("afk", "👀", "AFK detectado", "Volta pro jogo!");
    }, 90000);
  };
  ["pointermove", "keydown", "scroll", "touchstart"].forEach((ev) =>
    addEventListener(ev, resetIdle, { passive: true }),
  );
  resetIdle();
  const T0 = document.title;
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "Volta! O round vai começar 🔫" : T0;
  });
  try {
    console.log("%c🐉 BORA JOGAR", "font:800 28px sans-serif;color:#f2c14e");
    console.log(
      "%cCurioso, hein? Tenta o Konami code (↑↑↓↓←→←→BA). Criado por Rion.",
      "color:#cfe3ff;font-size:13px",
    );
  } catch (e) {}
})();
