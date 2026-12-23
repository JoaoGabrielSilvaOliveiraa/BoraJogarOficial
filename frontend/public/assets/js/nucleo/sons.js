/* =============================================================
   NÚCLEO · SONS
   Gravações enviadas pelo grupo, efeitos locais em Web Audio
   e o botão 🔊/🔇 no canto. Uso: BJ.sfx("coin"), BJ.sfx("boom")...
   ============================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = document.documentElement;
  const still = BJ.still;

  // Optional licensed recordings. Without a file each cue has an original synthesized sound.
  const recordings = {
    ace: "/assets/audio/ace.mp3",
    penta: "/assets/audio/penta.mp3",
    zawarudo: "/assets/audio/zawarudo.mp3",
    roadroller: "/assets/audio/roadroller.mp3",
  };
  let active;
  Promise.resolve().then(async () => {
    try {
      await BJ.conta;
      if (BJ.online)
        Object.assign(recordings, await (await BJ.fetch("/api/sounds")).json());
    } catch {
      /* keep synthesized cues */
    }
  });
  // ---------- sons (bem baixinhos, gerados no navegador) ----------
  // Volume geral em VOL. O botão 🔊/🔇 no canto liga e desliga (fica salvo).
  const VOL = 0.07;
  let AC = null,
    mute = false;
  try {
    mute = localStorage.getItem("bj-som") === "off";
  } catch (e) {}
  const ac = () => {
    if (mute) return null;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      return AC;
    } catch (e) {
      return null;
    }
  };
  function tone(f, d = 0.15, o = {}) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + (o.at || 0),
      os = c.createOscillator(),
      g = c.createGain();
    os.type = o.type || "sine";
    os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(VOL * (o.v || 1), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    os.connect(g).connect(c.destination);
    os.start(t);
    os.stop(t + d + 0.05);
  }
  function noise(d = 0.4, o = {}) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + (o.at || 0),
      n = c.sampleRate * d,
      bf = c.createBuffer(1, n, c.sampleRate),
      ch = bf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(),
      fl = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = bf;
    fl.type = "lowpass";
    fl.frequency.setValueAtTime(o.f || 1200, t);
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(VOL * (o.v || 1), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl).connect(g).connect(c.destination);
    s.start(t);
  }
  const notes = (fs, step = 0.09, o = {}) =>
    fs.forEach((f, i) => tone(f, o.d || 0.18, { ...o, at: i * step }));
  const SFX = {
    pop: () => tone(660, 0.08, { type: "triangle", to: 990, v: 0.6 }),
    coin: () => notes([988, 1319], 0.08, { type: "square", v: 0.35 }),
    ace: () => notes([523, 659, 784, 1047], 0.08, { type: "triangle" }),
    penta: () =>
      notes([392, 523, 659, 784, 1047, 1319], 0.08, {
        type: "triangle",
        d: 0.25,
      }),
    fanfare: () => {
      notes([523, 523, 523, 698], 0.12, { type: "square", v: 0.3, d: 0.14 });
      tone(880, 0.6, { type: "triangle", at: 0.5 });
    },
    boom: () => {
      noise(0.9, { f: 900, to: 60, v: 2.2 });
      tone(90, 0.6, { to: 35, v: 1.4 });
    },
    roar: () => {
      noise(1.1, { f: 500, to: 90, v: 2 });
      tone(140, 1, { type: "sawtooth", to: 55, v: 0.5 });
    },
    growl: (n = 1) =>
      tone(90 + n * 25, 0.18, { type: "sawtooth", to: 60 + n * 15, v: 0.35 }),
    beep: () => tone(1760, 0.06, { type: "square", v: 0.3 }),
    sad: () => notes([392, 370, 349, 330], 0.22, { type: "triangle", d: 0.3 }),
    magic: () =>
      notes([1319, 1568, 1760, 2093, 2637], 0.05, { v: 0.5, d: 0.3 }),
    ping: () => tone(880, 0.4, { v: 0.6 }),
    whoosh: () => noise(0.35, { f: 300, to: 3000, v: 0.8 }),
    hiss: () => noise(1.2, { f: 4000, to: 6000, v: 0.5 }),
  };
  const cues = {
    dragao: SFX.roar,
    gg: SFX.coin,
    ace: SFX.ace,
    penta: SFX.penta,
    rion: SFX.fanfare,
    menos20: SFX.sad,
    baron: SFX.magic,
    ward: SFX.ping,
    headshot: SFX.pop,
    gank: SFX.whoosh,
    clutch: () => {
      tone(185, 0.6, { to: 370 });
      tone(740, 0.48, { at: 0.22 });
    },
    bora: () => {
      SFX.growl(3);
      notes([294, 440, 587], 0.14, { type: "triangle" });
    },
    ff: () => notes([440, 349, 523, 698], 0.1, { type: "triangle" }),
    zumbi: () => {
      noise(0.6, { f: 270, to: 510 });
      tone(95, 0.84, { type: "sawtooth", to: 50, v: 0.4 });
    },
    lag: () =>
      notes([300, 300, 155, 300, 155], 0.083, {
        type: "square",
        v: 0.22,
        d: 0.05,
      }),
    quack: () =>
      [0, 0.21].forEach((at) => {
        tone(740, 0.2, { at, type: "sawtooth", to: 370, v: 0.35 });
        tone(970, 0.18, { at, to: 680, v: 0.35 });
      }),
    nerf: () => tone(920, 0.7, { type: "triangle", to: 110 }),
    konami: () =>
      notes([262, 330, 392, 523, 392, 523, 659, 784, 1047], 0.078, {
        type: "square",
        v: 0.3,
      }),
    afk: () => notes([587, 440, 587], 0.22, { v: 0.65 }),
    dio: () => notes([330, 494, 659, 988], 0.115, { type: "triangle" }),
    jeen: () => notes([1175, 880, 1319, 1568], 0.14, { d: 0.35, v: 0.65 }),
    estrela: () => notes([784, 1175, 1568, 2349], 0.07, { d: 0.31, v: 0.58 }),
    spike: () => tone(280, 0.18, { to: 560 }),
    creeper: SFX.hiss,
  };
  BJ.clipPlaying = () =>
    !!active && !active.ended && !active.paused && !active.error;
  BJ.stopSounds = () => {
    active?.pause();
    active = null;
    AC?.close().catch(() => {});
    AC = null;
  };
  BJ.cue = (id) => {
    if (mute) return;
    active?.pause();
    active = null;
    if (!recordings[id]) return cues[id]?.();
    const clip = (active = new Audio(recordings[id]));
    // The supplied PENTAKILL track begins with 1.34 s of silence. Keep the source intact.
    if (id === "penta" && recordings[id].endsWith("penta.mp3"))
      clip.currentTime = 1.25;
    clip.volume = id === "penta" ? 0.58 : 0.78;
    clip.play().catch(() => {
      if (active === clip && !mute) cues[id]?.();
    });
    return clip;
  };
  BJ.sfx = (k, ...a) => {
    try {
      SFX[k] && SFX[k](...a);
    } catch (e) {}
  };
  // botão de som no canto da tela
  {
    const b = document.createElement("button");
    b.className = "snd";
    b.type = "button";
    const upd = () => {
      b.textContent = mute ? "🔇" : "🔊";
      b.setAttribute(
        "aria-label",
        mute ? "Ligar sons dos segredos" : "Desligar sons dos segredos",
      );
      b.title = b.getAttribute("aria-label");
      b.setAttribute("aria-pressed", String(!mute));
    };
    upd();
    b.addEventListener("click", () => {
      mute = !mute;
      if (mute) BJ.stopSounds();
      try {
        localStorage.setItem("bj-som", mute ? "off" : "on");
      } catch (e) {}
      upd();
      if (!mute) BJ.sfx("pop");
    });
    document.body.append(b);
  }
})();
