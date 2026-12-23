// Loaded on demand by both the React pages and the standalone tools.
(() => {
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = "/assets/css/tempo.css";
  const styled = new Promise((resolve, reject) => {
    sheet.onload = resolve;
    sheet.onerror = reject;
  });
  document.head.append(sheet);

  // Cue points in assets/audio/zawarudo.mp3, in seconds.
  const impact = 1.84,
    stop = 2.78,
    unwind = 8.06,
    release = 8.6,
    end = 9.78;
  const ticks = [2.98, 3.99, 4.98, 5.98, 6.99];
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const roman = "XII I II III IV V VI VII VIII IX X XI".split(" ");

  function repeat(count, render) {
    return Array.from({ length: count }, (_, i) =>
      render((i * 360) / count, i),
    ).join("");
  }

  function gear(x, y, size, teeth, direction) {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <g class="zw-gear" data-turn="${direction}" fill="url(#zw-brass)">
        ${repeat(teeth, (a) => `<path d="M-2 -23 H2 L2.8 -18 H-2.8 Z" transform="rotate(${a})"/>`)}
        <circle r="17" fill="none" stroke="url(#zw-brass)" stroke-width="6"/>
        ${repeat(6, (a) => `<path d="M-1 -16 H1 L2 0 H-2 Z" transform="rotate(${a})"/>`)}
        <circle r="5"/><circle r="2.5" fill="#291908"/>
      </g></g>`;
  }

  function dial() {
    return `<svg class="zw-dial" viewBox="-178 -178 356 356" aria-hidden="true">
      <defs>
        <linearGradient id="zw-brass" x2=".86" y2="1">
          <stop stop-color="#854714"/><stop offset=".17" stop-color="#ffe5a2"/>
          <stop offset=".30" stop-color="#c18228"/><stop offset=".48" stop-color="#fff6c0"/>
          <stop offset=".64" stop-color="#b26c18"/><stop offset=".84" stop-color="#f7c665"/>
          <stop offset="1" stop-color="#774012"/>
        </linearGradient>
        <radialGradient id="zw-face" cx=".45" cy=".36" r=".67">
          <stop stop-color="#31303b"/><stop offset=".6" stop-color="#111118"/><stop offset="1" stop-color="#020309"/>
        </radialGradient>
        <radialGradient id="zw-ruby" cx=".32" cy=".25">
          <stop stop-color="#ffe9a9"/><stop offset=".4" stop-color="#e46227"/><stop offset="1" stop-color="#610d15"/>
        </radialGradient>
        <path id="zw-hand" d="M0 18 L-3 8 L-2 -45 Q-3 -56 -6 -63 L0 -86 L6 -63 Q3 -56 2 -45 L3 8 Z" stroke="#553110" stroke-width=".65" fill="url(#zw-brass)"/>
      </defs>
      <g fill="none" stroke="#ffdc84">
        <circle r="162" stroke-width=".48" opacity=".7"/>
        <circle r="154" stroke-dasharray="1 4.04" stroke-width="2" opacity=".66"/>
      </g>
      ${repeat(12, (a) => `<path transform="rotate(${a})" d="M0 -153 L3 -162 L0 -171 L-3 -162 Z" fill="url(#zw-brass)"/>`)}
      <circle r="147" fill="url(#zw-brass)"/>
      <circle r="142" stroke="#56320e" stroke-width="1.5" fill="#3e260e"/>
      <circle r="139" fill="none" stroke="url(#zw-brass)" stroke-dasharray="2 1.64" stroke-width="5"/>
      <circle r="133" fill="url(#zw-face)" stroke="url(#zw-brass)" stroke-width="5"/>
      ${repeat(60, (a, i) => `<path transform="rotate(${a})" d="M0 -127 v${i % 5 ? 4 : 8}" stroke="#ffe098" stroke-width="${i % 5 ? 0.95 : 2.3}"/>`)}
      <g fill="#ffdf92" font-family="Georgia,serif" font-size="21" text-anchor="middle">
        ${repeat(12, (a, i) => `<text transform="rotate(${a}) translate(0 -106) rotate(${a > 90 && a < 270 ? 180 : 0})" y="7">${roman[i]}</text>`)}
      </g>
      <circle r="88" fill="none" stroke="url(#zw-brass)" stroke-width="1.6"/>
      <circle r="84" fill="none" stroke="#fec972" stroke-width=".6"/>
      ${repeat(72, (a) => `<path transform="rotate(${a})" d="M0 -82 L5 -48 L0 -14" fill="none" stroke="#c89545" stroke-width=".45" opacity=".27"/>`)}
      <path d="M-17 -60 L-9 -56 L0 -65 L9 -56 L17 -60 L12 -49 H-12 Z" fill="url(#zw-brass)"/>
      <text y="-33" x="2" text-anchor="middle" fill="#f3c472" font-family="Georgia,serif" font-size="14" letter-spacing="4">DIO</text>
      <circle cy="47" r="28" stroke="url(#zw-brass)" stroke-width="2.2" fill="#070709"/>
      ${gear(-8, 42, 0.68, 15, 1)}${gear(9, 55, 0.48, 11, -1.36)}
      ${repeat(4, (a) => `<g transform="rotate(${a + 45}) translate(0 -80)"><circle r="3" fill="url(#zw-brass)"/><path d="M-1.8 0H1.8" stroke="#633815"/></g>`)}
      <g class="zw-hands">
        <use href="#zw-hand" transform="rotate(-57) scale(.95 .78)"/>
        <use href="#zw-hand" transform="rotate(54) scale(.95 1.10)"/>
        <g class="zw-needle">
          <path d="M0 33 V-119" stroke="#ffa343" stroke-width="1.8"/>
          <path d="M0 -122 L-3 -108 H3 Z" fill="#ffcd6e"/>
          <circle cy="28" r="4.8" stroke="#ffb850" stroke-width="2" fill="#241709"/>
        </g>
        <circle r="9" fill="url(#zw-brass)"/><circle r="5.5" fill="url(#zw-ruby)"/>
      </g>
    </svg>`;
  }

  // A vector field encodes horizontal displacement in red and vertical in green.
  // Scale this one texture with the wave instead of rereading the whole page every frame.
  function makeField() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 384;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(384, 384);
    for (let y = 0, i = 0; y < 384; y++)
      for (let x = 0; x < 384; x++, i += 4) {
        const dx = x - 191.5,
          dy = y - 191.5;
        const r = Math.hypot(dx, dy);
        const u = (r - 155) / 18;
        const strength = (123 * Math.sin(u * 2.45) * Math.exp(-u * u)) / r;
        image.data[i] = 128 + dx * strength;
        image.data[i + 1] = 128 + dy * strength;
        image.data[i + 3] = 255;
      }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }
  let field;
  function makeScene(reduced) {
    const scene = document.createElement("div");
    scene.id = "btg-zw";
    scene.setAttribute("aria-hidden", "true");
    scene.innerHTML = `
      <div class="zw-frozen"></div>
      <div class="zw-ripple">
        <svg width="0" height="0" aria-hidden="true">
          <filter id="zw-lens" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
            <feFlood flood-color="#808080" result="neutral"/>
            <feImage preserveAspectRatio="none" result="field"/>
            <feMerge result="map"><feMergeNode in="neutral"/><feMergeNode in="field"/></feMerge>
            <feDisplacementMap in="SourceGraphic" in2="map" scale="100" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </svg>
        <div class="zw-refraction"></div><div class="zw-negative"></div><div class="zw-ring"></div>
      </div>
      <div class="zw-watch">${dial()}</div>
      <div class="zw-title"><span>ZA WARUDO!</span></div>`;
    if (!reduced)
      scene
        .querySelector("feImage")
        .setAttribute("href", (field ??= makeField()));
    return scene;
  }

  // Fetch the small animation sheet only when a time stop starts.
  import("./roadroller.js").catch(() => {});
  BJ.stopTime = async (audio, start, signal, counter) => {
    await styled;
    if (signal.aborted || document.hidden) {
      audio?.pause();
      return;
    }
    return new Promise((resolve) => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scene = makeScene(reduced);
      const get = (s) => scene.querySelector(s);
      const ripple = get(".zw-ripple"),
        filter = get("#zw-lens"),
        image = get("feImage"),
        lens = get("feDisplacementMap");
      const frost = get(".zw-frozen"),
        watch = get(".zw-watch"),
        title = get(".zw-title");
      const gears = scene.querySelectorAll(".zw-gear"),
        needle = get(".zw-needle");
      let roller,
        armed = false;
      let frame,
        done = false,
        origin = start,
        last = 0;
      document.body.append(scene);

      function pause(value) {
        if (BJ.timeStopped === value) return;
        BJ.timeStopped = value;
        document.documentElement.classList.toggle("btg-time-stop", value);
      }
      function finish(cancel = false) {
        if (done) return;
        done = true;
        cancelAnimationFrame(frame);
        clearTimeout(timeout);
        signal.removeEventListener("abort", cancelScene);
        counter(null);
        if (cancel) audio?.pause();
        roller?.dispose();
        pause(false);
        scene.remove();
        resolve();
      }
      function cancelScene() {
        finish(true);
      }
      let timeout = setTimeout(cancelScene, 14500);
      signal.addEventListener("abort", cancelScene, { once: true });

      function interrupt(next) {
        if (done || roller) return;
        clearTimeout(timeout);
        timeout = setTimeout(cancelScene, 12000);
        audio = next;
        last = 0;
        origin = performance.now();
        ripple.hidden = true;
        title.style.opacity = "0";
        frost.style.clipPath = "none";
        frost.style.opacity = "1";
        scene.style.setProperty("--zw-shade", 0);
        try {
          roller = BJ.rollerScene(scene, watch, reduced);
        } catch (error) {
          finish(true);
          console.error(error);
        }
      }

      function distort(radius, intensity) {
        // The SVG only holds filter definitions. Percentages would resolve to its zero-sized viewport.
        filter.setAttribute("width", innerWidth);
        filter.setAttribute("height", innerHeight);
        const size = Math.max(1, (radius * 384) / 155);
        image.setAttribute("width", size);
        image.setAttribute("height", size);
        image.setAttribute("x", (innerWidth - size) / 2);
        image.setAttribute("y", (innerHeight - size) / 2);
        lens.setAttribute(
          "scale",
          Math.min(148, innerWidth * 0.2, radius * 0.31) * intensity,
        );
        scene.style.setProperty("--zw-r", radius + "px");
        scene.style.setProperty("--zw-strength", intensity);
      }

      function paint(t) {
        const reveal = smooth((t - 0.1) / 0.58),
          fade = 1 - smooth((t - unwind) / 0.95);
        const arrival = smooth((t - 2.06) / 0.77),
          departure = smooth((t - unwind) / 1.08);
        const show = arrival * (1 - departure);
        const seconds = ticks.reduce(
          (n, beat) => n + smooth((t - beat + 0.03) / 0.115),
          0,
        );
        const spin = smooth((t - unwind) / 1.12);
        const progress =
          t < unwind
            ? clamp((t - impact) / (stop - impact))
            : 1 - clamp((t - release) / (end - release));
        const wave = progress > 0 && progress < 1 && !reduced;
        pause(t >= impact && t < end);
        ripple.hidden = !wave;
        if (wave) {
          const radius =
            Math.hypot(innerWidth, innerHeight) *
            0.62 *
            (1 - (1 - progress) ** 1.65);
          distort(radius, Math.min(1, progress * 12, (1 - progress) * 8));
          frost.style.clipPath = "circle(" + radius + "px at 50% 50%)";
        } else frost.style.clipPath = "none";
        frost.style.opacity = reduced
          ? smooth((t - impact) / 0.55) * (1 - smooth((t - release) / 0.65))
          : +(progress > 0);
        title.style.opacity = reveal * fade;
        scene.style.setProperty("--zw-shade", reveal * (1 - arrival));
        watch.style.opacity = show;
        if (reduced) return;
        title.style.transform =
          "translateY(" +
          arrival * -0.1 +
          "em) scale(" +
          (0.84 + reveal * 0.16) +
          ")";
        title.style.setProperty("--zw-rise", arrival);
        watch.style.transform =
          "scale(" +
          (0.62 + arrival * 0.38 + departure * 0.36) +
          ") rotate(" +
          (-18 * (1 - arrival) + spin * 38) +
          "deg)";
        needle.setAttribute(
          "transform",
          "rotate(" + (-30 + seconds * 6 + spin * 720) + ")",
        );
        for (const gear of gears)
          gear.setAttribute(
            "transform",
            "rotate(" + (seconds * 24 + spin * 600) * gear.dataset.turn + ")",
          );
      }
      function draw(now) {
        // Follow actual playback. After muting, let the same scene finish on the wall clock.
        if (audio && !audio.paused && !audio.error && audio.currentTime > 0)
          origin = now - audio.currentTime * 1000;
        const t = Math.max(last, (now - origin) / 1000);
        last = t;
        try {
          if (roller) {
            // Replay the original return wave with the new track's resume sound.
            if (t >= 6.86) return finish();
            if (t >= 5.14) {
              paint(unwind + t - 5.14);
              title.style.opacity = "0";
              watch.style.opacity = "0";
            }
            roller.paint(t);
          } else {
            if (t >= end) return finish();
            paint(t);
            const canInterrupt = t >= impact && t < unwind && !!BJ.rollerScene;
            if (armed !== canInterrupt) {
              armed = canInterrupt;
              counter(armed ? interrupt : null);
            }
          }
        } catch (e) {
          finish(true);
          return;
        }
        frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    });
  };
})();
