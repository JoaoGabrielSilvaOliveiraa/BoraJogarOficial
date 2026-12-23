/* =============================================================
   NÚCLEO · CÉU DE ESTRELAS
   O fundo animado com estrelas e estrelas cadentes.
   ============================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = document.documentElement;
  const still = BJ.still;

  // ---------- céu de estrelas ----------
  const cv = $("sky"),
    cx = cv.getContext("2d");
  let W,
    Hh,
    stars = [],
    mx = 0,
    my = 0,
    shoot = null;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    Hh = innerHeight;
    cv.width = W * d;
    cv.height = Hh * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round((W * Hh) / 7000) }, () => ({
      x: Math.random() * W,
      y: Math.random() * Hh,
      z: Math.random() * 0.9 + 0.1,
      p: Math.random() * 6.28,
    }));
  }
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", (e) => {
    mx = e.clientX / W - 0.5;
    my = e.clientY / Hh - 0.5;
  });
  function frame(t) {
    if (BJ.timeStopped) return void requestAnimationFrame(frame);
    cx.clearRect(0, 0, W, Hh);
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin((t / 1400) * s.z + s.p));
      cx.globalAlpha = a * s.z;
      cx.fillStyle = s.z > 0.8 ? "#fff3cf" : "#cfe3ff";
      const x = s.x - mx * 30 * s.z,
        y = s.y - my * 30 * s.z - scrollY * 0.05 * s.z;
      cx.fillRect(
        ((x % W) + W) % W,
        ((y % Hh) + Hh) % Hh,
        s.z * 1.8,
        s.z * 1.8,
      );
    }
    if (!shoot && Math.random() < 0.004)
      shoot = {
        x: Math.random() * W * 0.7 + W * 0.3,
        y: Math.random() * Hh * 0.3,
        l: 0,
      };
    if (shoot) {
      shoot.l += 14;
      const g = cx.createLinearGradient(
        shoot.x,
        shoot.y,
        shoot.x - shoot.l,
        shoot.y + shoot.l * 0.45,
      );
      g.addColorStop(0, "#fff3cf");
      g.addColorStop(1, "transparent");
      cx.globalAlpha = Math.max(0, 1 - shoot.l / 600);
      cx.strokeStyle = g;
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.moveTo(shoot.x, shoot.y);
      cx.lineTo(
        shoot.x - Math.min(shoot.l, 160),
        shoot.y + Math.min(shoot.l, 160) * 0.45,
      );
      cx.stroke();
      shoot.x -= 10;
      shoot.y += 4.5;
      if (shoot.l > 600) shoot = null;
    }
    cx.globalAlpha = 1;
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
