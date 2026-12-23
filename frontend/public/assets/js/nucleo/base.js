/* =============================================================
   NÚCLEO · BASE (carregar primeiro em todas as páginas)
   Cria o objeto BJ (usado pelos outros arquivos) e cuida do que é
   comum a todas as páginas: avisos (BJ.toast), copiar (BJ.copy),
   tema claro/escuro, animação ao rolar, brilho dos cartões, botões
   magnéticos e cursor dourado.
   Ordem dos arquivos do núcleo em cada página:
     base → conta → sons → efeitos → ceu → menu-celular → segredos
   ============================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.BJ = window.BJ || {};
  BJ.still = still;

  // ---------- elementos fixos (céu, avisos, cursor) ----------
  document.body.insertAdjacentHTML(
    "afterbegin",
    '<canvas id="sky" aria-hidden="true"></canvas><div id="toast" role="status" aria-live="polite"></div><canvas id="fx" aria-hidden="true"></canvas><div id="ann" aria-hidden="true"></div><div id="cur" aria-hidden="true"></div><div id="ring" aria-hidden="true"></div>',
  );

  // ---------- avisos ----------
  const T = $("toast");
  let tt;
  BJ.toast = (m, ms) => {
    T.textContent = m;
    T.classList.add("on");
    clearTimeout(tt);
    tt = setTimeout(() => T.classList.remove("on"), ms || 2600);
  };
  // ---------- copiar texto ----------
  BJ.copy = async (text, btn) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.append(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (_) {}
      ta.remove();
    }
    if (btn) {
      const o = btn.textContent;
      btn.textContent = "Copiado!";
      btn.classList.add("ok");
      setTimeout(() => {
        btn.textContent = o;
        btn.classList.remove("ok");
      }, 1500);
    }
  };

  // ---------- tema claro/escuro (botão sol/lua) ----------
  const tb = $("tt");
  const sync = () => {
    const L = H.getAttribute("data-bj") === "light";
    if (tb)
      tb.setAttribute(
        "aria-label",
        L ? "Mudar para o tema escuro" : "Mudar para o tema claro",
      );
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = L ? "#f3f5fb" : "#f2c14e";
    document.dispatchEvent(
      new CustomEvent("bj-theme", { detail: { light: L } }),
    );
  };
  sync();
  if (tb)
    tb.addEventListener("click", () => {
      const to = H.getAttribute("data-bj") === "light" ? "dark" : "light";
      const apply = () => {
        if (to === "light") H.setAttribute("data-bj", "light");
        else H.removeAttribute("data-bj");
        try {
          localStorage.setItem("bj-theme", to);
        } catch (_) {}
        sync();
      };
      if (document.startViewTransition && !still) {
        const r = tb.getBoundingClientRect(),
          x = r.left + r.width / 2,
          y = r.top + r.height / 2,
          R = Math.hypot(
            Math.max(x, innerWidth - x),
            Math.max(y, innerHeight - y),
          );
        const t = document.startViewTransition(apply);
        t.ready
          .then(() =>
            H.animate(
              {
                clipPath: [
                  "circle(0px at " + x + "px " + y + "px)",
                  "circle(" + R + "px at " + x + "px " + y + "px)",
                ],
              },
              {
                duration: 650,
                easing: "cubic-bezier(.4,0,.2,1)",
                pseudoElement: "::view-transition-new(root)",
              },
            ),
          )
          .catch(() => {});
      } else apply();
    });

  // ---------- animação ao rolar a página ----------
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.1 },
  );
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));
  BJ.reveal = (root) =>
    root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));

  // ---------- brilho que segue o mouse nos cartões ----------
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest && e.target.closest(".glass");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  });

  // ---------- botões magnéticos ----------
  if (!still && matchMedia("(pointer:fine)").matches)
    document.querySelectorAll(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform =
          "translate(" +
          (e.clientX - r.left - r.width / 2) * 0.18 +
          "px," +
          (e.clientY - r.top - r.height / 2) * 0.25 +
          "px)";
      });
      b.addEventListener("pointerleave", () => {
        b.style.transform = "";
      });
    });

  // ---------- cursor dourado ----------
  if (matchMedia("(pointer:fine)").matches && !still) {
    const cu = $("cur"),
      ri = $("ring");
    H.classList.add("cc");
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100;
    addEventListener("pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      cu.style.opacity = ri.style.opacity = 1;
      const t = e.target;
      H.classList.toggle(
        "txt",
        !!(t.closest && t.closest("input,textarea,select")),
      );
      ri.classList.toggle(
        "hov",
        !!(t.closest && t.closest("a,button,label.chk,summary,.drop")),
      );
    });
    addEventListener("pointerdown", () => ri.classList.add("down"));
    addEventListener("pointerup", () => ri.classList.remove("down"));
    document.addEventListener("pointerleave", () => {
      cu.style.opacity = ri.style.opacity = 0;
    });
    (function loop() {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      cu.style.transform = "translate(" + x + "px," + y + "px)";
      ri.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
  }
})();
