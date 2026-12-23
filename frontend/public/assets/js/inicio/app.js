/* =============================================================
   HOME
   Jogos, contadores ao vivo do Discord e o dragão do topo.
   ============================================================= */
{
  const $ = (id) => document.getElementById(id);
  // ===== jogos =====
  const RIOT = [
    ["VALORANT", "FPS tático 5v5", "VAL", "#ff4655", 1],
    ["League of Legends", "MOBA 5v5", "LoL", "#c8aa6e", 1],
    ["Teamfight Tactics", "Auto battler de estratégia", "TFT", "#7c5cff"],
  ];
  const TOP = [
    ["Counter-Strike 2", "FPS tático", "CS2", "#e8a93a"],
    ["Project Zomboid", "Sobrevivência zumbi", "PZ", "#8bc34a"],
    ["PEAK", "Escalada co-op", "PK", "#ff8a65"],
    ["Minecraft", "Sandbox e sobrevivência", "MC", "#66bb6a"],
    ["Roblox", "Plataforma de jogos", "RBX", "#e0e0e0"],
    ["R.E.P.O.", "Terror co-op", "RP", "#ffca28"],
    ["Epic Seven", "RPG gacha", "E7", "#9fa8ff"],
    ["GTA VI", "Mundo aberto", "GTA", "#f06292"],
    ["Where Winds Meet", "RPG de ação wuxia", "WW", "#80cbc4"],
  ];
  const MORE = [
    "Fortnite",
    "Star Citizen",
    "Final Fantasy XIV Online",
    "Arena Breakout: Infinite",
    "Escape from Tarkov: Arena",
    "KovaaK's Aim Trainer",
    "LOCKDOWN Protocol",
    "Dead by Daylight",
    "Overwatch",
    "THE FINALS",
    "Brawlhalla",
    "Zenless Zone Zero",
    "World of Warcraft",
    "MARVEL SNAP",
    "ROB RUN",
    "Just Volleyball",
  ];
  const slug = (n) =>
    n
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const isLight = () =>
    document.documentElement.getAttribute("data-bj") === "light";
  function setArt(im) {
    if (isLight()) {
      im.dataset.try = "dia";
      im.src = "assets/jogos/" + im.dataset.s + "-dia.jpg";
    } else {
      im.dataset.try = "";
      im.src = "assets/jogos/" + im.dataset.s + ".jpg";
    }
  }
  document.addEventListener("bj-theme", () =>
    document.querySelectorAll("#jogos .art").forEach(setArt),
  );
  const card = ([n, g, m, c, star], tag) => {
    const a = document.createElement("article");
    a.className = "glass game rv";
    a.style.setProperty("--c1", c);
    const im = new Image();
    im.alt = "";
    im.loading = "lazy";
    im.className = "art";
    im.dataset.s = slug(n);
    im.onload = () => a.classList.add("has-art");
    im.onerror = () => {
      if (im.dataset.try === "dia") {
        im.dataset.try = "";
        im.src = "assets/jogos/" + im.dataset.s + ".jpg";
      } else im.remove();
    };
    setArt(im);
    a.append(im);
    if (tag) {
      const t = document.createElement("b");
      t.className = "tag";
      t.textContent = tag;
      a.append(t);
    }
    if (star) {
      const st = document.createElement("b");
      st.className = "star";
      st.textContent = "★ Mais jogado";
      a.append(st);
    }
    const mo = document.createElement("b");
    mo.className = "mono";
    mo.textContent = m;
    const h = document.createElement("h3");
    h.textContent = n;
    const s = document.createElement("span");
    s.textContent = g;
    a.append(mo, h, s);
    return a;
  };
  RIOT.forEach((g) => $("g-riot").append(card(g, "RIOT GAMES")));
  TOP.forEach((g) => $("g-top").append(card(g, "DESTAQUE")));
  MORE.forEach((n) => {
    const c = document.createElement("span");
    c.className = "chip";
    c.textContent = n;
    $("g-more").append(c);
  });
  document.querySelectorAll("#jogos .rv").forEach((el) =>
    new IntersectionObserver(
      (es, o) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            o.disconnect();
          }
        }),
      { threshold: 0.1 },
    ).observe(el),
  );

  // ===== Agora no Reino: calls e jogos (widget do Discord) =====
  // Só aparece quem deixa o status visível no Discord. Para mostrar uma sala de voz aqui,
  // ela precisa estar liberada para @everyone e o widget ligado nas configurações do servidor.
  function agoraNoReino(d) {
    const membros = d.members || [];
    const salas = new Map((d.channels || []).map((c) => [c.id, c.name]));
    const el = (tag, cls, txt) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (txt != null) e.textContent = txt;
      return e;
    };

    // calls: agrupa quem está em cada sala de voz
    const porSala = new Map();
    membros.forEach((m) => {
      if (!m.channel_id) return;
      if (!porSala.has(m.channel_id)) porSala.set(m.channel_id, []);
      porSala.get(m.channel_id).push(m);
    });
    const calls = $("agora-calls");
    calls.textContent = "";
    [...porSala.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .forEach(([id, gente]) => {
        const c = el("div", "agora-call");
        c.append(el("span", "agora-sala", "🔊 " + (salas.get(id) || "Call")));
        const avs = el("span", "avs");
        gente.slice(0, 5).forEach((m) => {
          const i = el("img");
          i.src = m.avatar_url || "assets/img/logo.webp";
          i.alt = "";
          i.title = m.username;
          i.width = i.height = 30;
          i.loading = "lazy";
          avs.append(i);
        });
        if (gente.length > 5)
          avs.append(el("span", "", "+" + (gente.length - 5)));
        c.append(avs);
        calls.append(c);
      });
    // Salas só aparecem no widget se estiverem abertas para @everyone.
    // Se nenhuma estiver, o bloco de calls some e fica só o resumo e os jogos.
    const temSalasPublicas = (d.channels || []).length > 0;
    calls.classList.toggle("hide", !temSalasPublicas);
    if (temSalasPublicas && !porSala.size) {
      const vazio = el(
        "p",
        "agora-vazio",
        "Ninguém em call agora… que tal chamar a galera? 🐉 ",
      );
      const a = el("a", "", "Abrir o Discord");
      a.href = "https://discord.com/invite/" + INV;
      a.target = "_blank";
      a.rel = "noopener";
      vazio.append(a);
      calls.append(vazio);
    }

    // jogos: conta o que cada um está jogando
    const jogos = new Map();
    membros.forEach((m) => {
      const nome = (m.activity && m.activity.name) || (m.game && m.game.name);
      if (nome) jogos.set(nome, (jogos.get(nome) || 0) + 1);
    });
    const lista = $("agora-jogos");
    lista.textContent = "";
    const top = [...jogos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (top.length) {
      lista.append(el("span", "agora-rotulo", "🎮 Jogando agora:"));
      top.forEach(([nome, n]) =>
        lista.append(el("span", "agora-jogo", n > 1 ? `${nome} · ${n}` : nome)),
      );
    }

    const emCall = membros.filter((m) => m.channel_id).length;
    $("agora-resumo").textContent =
      fmt(d.presence_count || membros.length) +
      " online" +
      (emCall ? " · " + fmt(emCall) + " em call" : "");
    $("agora").classList.remove("hide");
  }

  // ===== Discord ao vivo =====
  const GID = "1044113933700710490";
  let INV = "uwJ9pJM4Wn";
  const fmt = (n) => Number(n).toLocaleString("pt-BR");
  async function live() {
    INV = await BJ.invite;
    try {
      const r = await fetch(
        "https://discord.com/api/guilds/" + GID + "/widget.json",
        { cache: "no-store" },
      );
      if (!r.ok) throw 0;
      const d = await r.json();
      $("n-on").textContent = fmt(d.presence_count || 0);
      $("p-on").classList.remove("wait");
      $("live-status").hidden = true;
      agoraNoReino(d);
      const v = (d.members || []).filter((m) => m.channel_id);
      $("n-call").textContent = fmt(v.length);
      $("p-call").classList.remove("wait");
      const box = $("avs");
      box.textContent = "";
      v.slice(0, 6).forEach((m) => {
        if (!m.avatar_url) return;
        const i = document.createElement("img");
        i.src = m.avatar_url;
        i.alt = "";
        i.width = 30;
        i.height = 30;
        i.loading = "lazy";
        box.append(i);
      });
      if (v.length > 6) {
        const s = document.createElement("span");
        s.textContent = "+" + (v.length - 6);
        box.append(s);
      }
      if (!v.length) $("p-call").classList.add("hide");
      else $("p-call").classList.remove("hide");
    } catch (e) {
      $("live-status").hidden = false;
      $("agora").classList.add("hide");
      $("p-on").classList.add("hide");
      $("p-call").classList.add("hide");
    }
    try {
      const r = await fetch(
        "https://discord.com/api/v10/invites/" + INV + "?with_counts=true",
      );
      if (!r.ok) throw 0;
      const d = await r.json();
      if (d.approximate_member_count) {
        $("n-mem").textContent = fmt(d.approximate_member_count);
        $("p-mem").classList.remove("wait");
      } else throw 0;
      if (
        $("p-on").classList.contains("hide") &&
        d.approximate_presence_count
      ) {
        $("n-on").textContent = fmt(d.approximate_presence_count);
        $("p-on").classList.remove("hide", "wait");
      }
    } catch (e) {
      $("p-mem").classList.add("hide");
    }
  }
  live();
  setInterval(live, 60000);

  // ===== dragão =====
  const di = $("dimg");
  if (!BJ.still)
    addEventListener("pointermove", (e) => {
      if (BJ.timeStopped) return;
      const x = e.clientX / innerWidth - 0.5,
        y = e.clientY / innerHeight - 0.5;
      di.style.transform =
        "rotateY(" +
        x * 12 +
        "deg) rotateX(" +
        -y * 8 +
        "deg) translate(" +
        x * 14 +
        "px," +
        y * 10 +
        "px)";
    });
}
