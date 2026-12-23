// A single timeline, driven by tempo.js. Nothing in this module schedules
// another animation loop or mutates page content.
(() => {
  const frames = new Image();
  frames.src = "/assets/img/roadroller.webp";
  const hit = 2.76;
  const blows = [hit, 3.04, 3.32, 3.65, 3.86, 4.14, 4.47, 4.74, 5.0];
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const tau = 2 * Math.PI;
  const ready = (image) => image.complete && image.naturalWidth > 0;

  // Capture the actual hand position for the shards of the broken dial.
  function snapshot(watch) {
    const copy = watch.querySelector("svg").cloneNode(true);
    copy.setAttribute("width", 600);
    copy.setAttribute("height", 600);
    const image = new Image();
    image.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(copy));
    return image;
  }

  // Paused Web Animations give the timeline reversible control of the page.
  // Cancelling them restores the original styles even if the user presses Esc.
  function squeeze() {
    const animations = [];
    for (const node of document.querySelectorAll(
      "#root > :is(header,main,footer),body > :is(header,main,section,footer,nav,.wrap)",
    )) {
      const rect = node.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight || !node.animate) continue;
      const origin = "50% " + (innerHeight - rect.top) + "px";
      const a = node.animate(
        [
          { transformOrigin: origin, scale: "1 1" },
          { transformOrigin: origin, scale: "1 0.34" },
        ],
        { duration: 1000, fill: "both" },
      );
      a.pause();
      animations.push(a);
    }
    return {
      set: (n) => animations.forEach((a) => (a.currentTime = n * 1000)),
      cancel: () => animations.forEach((a) => a.cancel()),
    };
  }

  function polygon(ctx, points, color) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawClock(ctx, dial, t, size) {
    const fall = clamp((t - 0.55) / 1.05);
    const radius = size * 0.56;
    ctx.save();
    ctx.globalAlpha = 1 - ease((t - 1) / 0.56);
    for (let i = 0; i < 13; i++) {
      const angle = (i * tau) / 13;
      const jump = fall * radius * (1.12 + 0.32 * (i % 4));
      ctx.save();
      ctx.translate(
        Math.cos(angle + 0.24) * jump,
        Math.sin(angle + 0.24) * jump + radius * fall ** 2 * 1.3,
      );
      ctx.rotate(angle + fall * (i % 2 ? 1 : -1));
      const edge = [
        [0, 0],
        [0.23, 0.035],
        [0.31, -0.023],
        [0.64, 0.044],
        [0.72, 0],
        [1, 0],
      ];
      const path = new Path2D();
      for (const [x, y] of edge) path.lineTo(x * radius, y * radius);
      if (t > 0.024 * i && t < 1.24) {
        ctx.strokeStyle = "#331340";
        ctx.lineWidth = 4;
        ctx.stroke(path);
        ctx.strokeStyle = "#fff4a4";
        ctx.lineWidth = 1.5;
        ctx.stroke(path);
      }
      const a = tau / 13;
      for (const [x, y] of edge.slice().reverse())
        path.lineTo(
          (x * Math.cos(a) - y * Math.sin(a)) * radius,
          (x * Math.sin(a) + y * Math.cos(a)) * radius,
        );
      path.closePath();
      if (fall > 0 && ready(dial)) {
        ctx.clip(path);
        ctx.rotate(-angle);
        ctx.drawImage(dial, -size / 2, -size / 2, size, size);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Jagged gold fissures fan out from the landing point.
  function fissures(ctx, t, width, height) {
    const grow = ease((t - hit) / 0.38);
    if (!grow) return;
    ctx.save();
    ctx.scale(width * grow, height * grow);
    for (let i = 0; i < 15; i++) {
      const a = (i * tau) / 15;
      ctx.save();
      ctx.rotate(a);
      const length = 0.42 + 0.16 * Math.cos(i * 5);
      polygon(
        ctx,
        [
          [0, 0],
          [0.12, -0.007],
          [0.175, 0.011],
          [0.29, -0.008],
          [0.31, 0.003],
          [length, -0.018],
          [0.31, 0.007],
          [0.287, -0.002],
          [0.172, 0.018],
          [0.119, 0.004],
        ],
        i % 2 ? "#ef931c" : "#ffe4a7",
      );
      polygon(
        ctx,
        [
          [0.175, 0.011],
          [0.236, 0.066],
          [0.252, 0.061],
          [0.302, 0.105],
          [0.252, 0.065],
          [0.235, 0.072],
        ],
        "#ffca59",
      );
      ctx.restore();
    }
    ctx.restore();
  }

  // Seed once per performance so paths are independent of the frame rate.
  function fragments() {
    return Array.from({ length: 114 }, (_, i) => ({
      time: i < 58 ? hit : blows[1 + (i % 8)],
      vx: (i % 2 ? 1 : -1) * (0.2 + Math.random() * 0.82),
      vy: -0.12 - Math.random() * 0.76,
      offset: (Math.random() - 0.5) * 0.72,
      size: 0.004 + Math.random() * 0.017,
      spin: (Math.random() - 0.5) * 22,
      color: ["#ffbd41", "#fff2c5", "#512338", "#c48148", "#26162b"][i % 5],
    }));
  }

  BJ.rollerScene = (scene, watch, reduced) => {
    const dial = snapshot(watch);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const title = document.createElement("strong");
    canvas.className = "rr-stage";
    title.className = "rr-title";
    title.textContent = "ROAD ROLLER DA!";
    title.dataset.label = title.textContent;
    scene.append(canvas, title);
    const chips = fragments();
    let press, width, height, size, scale;

    function layout() {
      width = innerWidth;
      height = innerHeight;
      scale = Math.min(
        2,
        devicePixelRatio || 1,
        2100 / Math.max(width, height),
      );
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      size = watch.offsetWidth;
      press?.cancel();
      press = null;
    }
    function paint(t) {
      if (width !== innerWidth || height !== innerHeight) layout();
      const fall = clamp((t - 1.94) / (hit - 1.94)) ** 2;
      const restore = ease((t - 5.08) / 1.07);
      const punch = blows.reduce(
        (v, b) => (t < b ? v : Math.max(v, Math.exp(-(t - b) * 14))),
        0,
      );
      const w = Math.min(width * 1.03, height * 0.91, 820);
      const h = (w * 222) / 383;
      const floor = height * 0.53 + h * 0.39;
      const x = width * 0.5 - w * 0.028;
      const y = height * 0.53;
      const fade = 1 - ease((t - 5.02) / 0.85);
      const offset = reduced ? 0 : punch * 7 * Math.sin(81 * t);
      const rise = reduced ? 1 : ease((t - 1.53) / 0.87);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      canvas.style.opacity = fade;
      title.style.opacity = fade * (reduced ? 1 : ease((t - 0.68) / 0.36));
      title.style.top =
        height * 0.49 - rise * (h * 0.53 + height * 0.04) + offset + "px";
      title.style.transform =
        "translate(-50%,-50%) rotate(-5deg) skewX(-10deg) scale(" +
        (reduced ? 1 : 1 - 0.16 * rise + 0.035 * punch) +
        ")";
      if (!reduced && t >= hit) {
        press ??= squeeze();
        press.set(
          (1 - restore) * (0.78 * ease((t - hit) / 0.11) + 0.2 * punch),
        );
      }

      if (!fade) return;
      const shade = ctx.createRadialGradient(
        width / 2,
        y,
        0,
        width / 2,
        y,
        Math.max(width, height) * 0.73,
      );
      shade.addColorStop(0, "#59225a80");
      shade.addColorStop(0.64, "#240c3094");
      shade.addColorStop(1, "#080312de");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
      watch.style.opacity =
        !reduced && (t <= 0.55 || !ready(dial))
          ? 1 - ease((t - 0.55) / 0.24)
          : 0;
      if (!reduced && t < 1.57) {
        ctx.save();
        ctx.translate(width / 2, height / 2);
        drawClock(ctx, dial, t, size);
        ctx.restore();
      }

      // Ink speed lines, lit from below as the machine approaches.
      if (!reduced) {
        ctx.save();
        ctx.translate(width / 2, y + offset);
        ctx.globalAlpha = 0.79 * ease((t - 0.44) / 1.14);
        for (let i = 0; i < 92; i++) {
          ctx.rotate(tau / 92);
          const r = Math.hypot(width, height) * 0.63;
          const tip =
            r *
            (0.35 +
              0.19 * Math.cos(i * 39) +
              0.03 * Math.sin(t * 8 + i) -
              0.06 * punch);
          const thick = i % 5 === 0 ? r * 0.025 : r * 0.008;
          polygon(
            ctx,
            [
              [tip, 0],
              [r, thick],
              [r, -thick],
            ],
            i % 4 ? "#0b0214bf" : "#ffbf597f",
          );
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(width / 2, floor + offset);
      ctx.scale(1, 0.14);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.66);
      shadow.addColorStop(0, "#000");
      shadow.addColorStop(0.58, "#0e0117cc");
      shadow.addColorStop(1, "#15011100");
      ctx.fillStyle = shadow;
      ctx.globalAlpha = reduced ? 1 : ease((t - 0.45) / 1.65);
      ctx.fillRect(-w, -w, 2 * w, 2 * w);
      ctx.restore();

      if (!reduced && t >= hit) {
        ctx.save();
        ctx.translate(width / 2, floor + offset);
        fissures(ctx, t, width, height);
        const wave = clamp((t - hit) / 0.58);
        if (wave < 1) {
          ctx.strokeStyle = "#ffefb0";
          ctx.lineWidth = 12 * (1 - wave);
          ctx.globalAlpha = 1 - wave;
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            w * (0.21 + wave),
            w * (0.08 + wave * 0.24),
            0,
            0,
            tau,
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      if (ready(frames)) {
        ctx.save();
        ctx.translate(
          x,
          y + offset - (reduced ? 0 : (1 - fall) * (y + h * 0.68)),
        );
        if (!reduced) ctx.rotate(-0.125 * (1 - fall));
        const frame = reduced
          ? 1
          : Math.min(43, Math.floor(Math.max(0, t - hit) * 18.75));
        ctx.drawImage(
          frames,
          (frame % 8) * 383,
          Math.floor(frame / 8) * 222,
          383,
          222,
          -w / 2,
          -h / 2,
          w,
          h,
        );
        ctx.restore();
      }
      if (reduced) return;
      for (const c of chips) {
        const dt = t - c.time;
        if (dt < 0 || dt > 1.24) continue;
        const s = w * c.size;
        ctx.save();
        ctx.translate(
          x + w * (c.offset + c.vx * dt),
          floor + w * (dt * c.vy + 0.77 * dt * dt),
        );
        ctx.rotate(dt * c.spin);
        polygon(
          ctx,
          [
            [0, -s],
            [0.54 * s, 0],
            [0.25 * s, s],
            [-s, 0.3 * s],
          ],
          c.color,
        );
        polygon(
          ctx,
          [
            [0, -s],
            [0.54 * s, 0],
            [0, 0.4 * s],
          ],
          "#ffda83",
        );
        ctx.restore();
      }
    }
    return { paint, dispose: () => press?.cancel() };
  };
})();
