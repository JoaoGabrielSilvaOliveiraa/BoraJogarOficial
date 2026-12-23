/* =============================================================
   GERADOR · APP (VALORANT)
   Estado da tela, abas, imagem para ASCII, modelos salvos e prévia do chat.
   ============================================================= */

const $ = (id) => document.getElementById(id);
const ids = ["txt", "w", "fill", "parts", "caps", "tpl", "lnickgame", "ladj"];
let mode = "tpl";
let animNext = true;
try {
  const s = JSON.parse(localStorage.getItem("vasc") || "{}");
  ids.forEach((i) => {
    if (s[i] != null) $(i).value = s[i];
  });
  if (s.pad != null) $("pad").checked = s.pad;
  if (s.mode) mode = s.mode;
} catch (e) {}

function build() {
  const W = Math.max(10, Math.min(60, parseInt($("w").value) || 26));
  const f = $("fill").value || "░";
  const keep = $("caps").value === "keep";
  let r;
  if (mode === "img") {
    const ir = imgRows(W);
    r = ir ? { rows: ir, warn: "" } : { rows: ["MANDE UMA IMAGEM"], warn: "" };
  } else if (mode === "big") r = big($("txt").value, W);
  else if (mode === "box") r = box($("txt").value, W, keep);
  else {
    const up = (v) => (keep ? v : v.toUpperCase());
    r = tpl(
      $("tpl").value,
      {
        top: up($("ttop").value),
        mid: up($("tmid").value),
        bot: up($("tbot").value),
        pct: $("tpct").value,
        art: $("tart").value,
      },
      W,
    );
  }
  let rows = r.rows.map((x) => center(x, W, " "));
  if ($("pad").checked) rows = ["".padEnd(W, " "), ...rows, "".padEnd(W, " ")];
  rows = rows.map((x) => x.replace(/[ ░]/g, f));
  return { rows, warn: r.warn, W };
}

let IMG = null;
function lum(d, i) {
  const a = d[i + 3] / 255;
  return (
    (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) * a + 255 * (1 - a)
  );
}
function imgRows(W) {
  if (!IMG) return null;
  const half = $("istyle").value === "half";
  const asp = parseFloat($("ih").value) || 1;
  const pw = W;
  let ph = Math.max(
    1,
    Math.round(
      ((W * IMG.naturalHeight) / IMG.naturalWidth) * asp * (half ? 1 : 0.5),
    ),
  );
  if (half && ph % 2) ph++;
  const c = document.createElement("canvas");
  c.width = pw;
  c.height = ph;
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(IMG, 0, 0, pw, ph);
  const d = x.getImageData(0, 0, pw, ph).data;
  const L = new Float32Array(pw * ph);
  for (let i = 0; i < pw * ph; i++) L[i] = lum(d, i * 4);
  const t = +$("thr").value,
    inv = $("inv").checked,
    on = new Uint8Array(pw * ph);
  if ($("dith").checked) {
    for (let y = 0; y < ph; y++)
      for (let xx = 0; xx < pw; xx++) {
        const i = y * pw + xx,
          o = L[i],
          n = o < t ? 0 : 255,
          e = o - n;
        on[i] = n === 0 ? 1 : 0;
        if (xx + 1 < pw) L[i + 1] += (e * 7) / 16;
        if (y + 1 < ph) {
          if (xx) L[i + pw - 1] += (e * 3) / 16;
          L[i + pw] += (e * 5) / 16;
          if (xx + 1 < pw) L[i + pw + 1] += e / 16;
        }
      }
  } else for (let i = 0; i < pw * ph; i++) on[i] = L[i] < t ? 1 : 0;
  if (inv) for (let i = 0; i < on.length; i++) on[i] ^= 1;
  const rows = [];
  if (half) {
    for (let y = 0; y < ph; y += 2) {
      let r = "";
      for (let xx = 0; xx < pw; xx++) {
        const a = on[y * pw + xx],
          b = y + 1 < ph ? on[(y + 1) * pw + xx] : 0;
        r += a && b ? "█" : a ? "▀" : b ? "▄" : "░";
      }
      rows.push(r);
    }
  } else
    for (let y = 0; y < ph; y++) {
      let r = "";
      for (let xx = 0; xx < pw; xx++) r += on[y * pw + xx] ? "█" : "░";
      rows.push(r);
    }
  while (rows.length && /^░+$/.test(rows[0])) rows.shift();
  while (rows.length && /^░+$/.test(rows[rows.length - 1])) rows.pop();
  return rows;
}
function loadImg(f) {
  if (!f || !f.type.startsWith("image/")) return;
  const im = new Image();
  im.onload = () => {
    IMG = im;
    const c = document.createElement("canvas"),
      k = Math.min(1, 64 / Math.max(im.naturalWidth, im.naturalHeight));
    c.width = Math.max(1, (im.naturalWidth * k) | 0);
    c.height = Math.max(1, (im.naturalHeight * k) | 0);
    const x = c.getContext("2d");
    x.drawImage(im, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const h = new Array(256).fill(0);
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      h[Math.round(lum(d, i))]++;
      n++;
    }
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * h[i];
    let sB = 0,
      wB = 0,
      best = 0,
      th = 128;
    for (let i = 0; i < 256; i++) {
      wB += h[i];
      if (!wB) continue;
      const wF = n - wB;
      if (!wF) break;
      sB += i * h[i];
      const mB = sB / wB,
        mF = (sum - sB) / wF,
        v = wB * wF * (mB - mF) ** 2;
      if (v > best) {
        best = v;
        th = i;
      }
    }
    $("thr").value = th;
    $("dropt").textContent = f.name + " (toque pra trocar)";
    animNext = true;
    render();
  };
  im.onerror = () => {
    $("dropt").textContent =
      "Não consegui abrir essa imagem. Tente PNG ou JPG.";
  };
  im.src = URL.createObjectURL(f);
}
let MY = [];
try {
  MY = JSON.parse(localStorage.getItem("vasc-my") || "[]");
} catch (e) {}
const saveMy = () => {
  try {
    localStorage.setItem("vasc-my", JSON.stringify(MY));
  } catch (e) {}
};
function chatWrap(msg, W) {
  const out = [];
  let cur = "";
  for (let w of msg.split(" ")) {
    while ([...w].length > W) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      const c = [...w];
      out.push(c.slice(0, W).join(""));
      w = c.slice(W).join("");
    }
    if (cur === "") cur = w;
    else if ([...cur].length + 1 + [...w].length <= W) cur += " " + w;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out;
}
function copyBtn(msg) {
  const btn = document.createElement("button");
  btn.className = "copy";
  btn.textContent = "Copiar";
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(msg);
      btn.textContent = "Copiado!";
      btn.classList.add("ok");
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = msg;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        btn.textContent = "Copiado!";
        btn.classList.add("ok");
      } catch (_) {
        btn.textContent = "Selecione e copie";
      }
      ta.remove();
    }
    setTimeout(() => {
      btn.textContent = "Copiar";
      btn.classList.remove("ok");
    }, 1600);
  });
  return btn;
}
function card(title, msg, W, extra) {
  const d = document.createElement("div");
  d.className = "part";
  const h = document.createElement("div");
  h.className = "part-h";
  const b = document.createElement("b");
  b.textContent = title + " · " + [...msg].length + " caracteres";
  const bx = document.createElement("div");
  bx.className = "btns";
  bx.append(copyBtn(msg));
  if (extra) bx.append(extra);
  h.append(b, bx);
  const chat = document.createElement("div");
  chat.className = "chat";
  const pre = document.createElement("pre");
  setGrid(pre, chatWrap(msg, W).join("\n"));
  chat.append(pre);
  d.append(h, chat);
  return d;
}
function renderMy() {
  const W = Math.max(10, Math.min(60, parseInt($("w").value) || 26));
  const out = $("parts-out");
  out.innerHTML = "";
  const draft = $("myart")
    .value.replace(/\s*\n\s*/g, " ")
    .trim();
  if (draft) out.append(card("Prévia", draft, W));
  if (!MY.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent =
      "Você ainda não salvou nenhum modelo. Cole uma arte ao lado e clique em salvar.";
    out.append(p);
  }
  MY.forEach((m, i) => {
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "Apagar";
    del.addEventListener("click", () => {
      if (del.dataset.sure) {
        MY.splice(i, 1);
        saveMy();
        render();
      } else {
        del.dataset.sure = "1";
        del.textContent = "Confirmar?";
      }
    });
    out.append(card(m.n, m.t, W, del));
  });
  $("meta").textContent =
    MY.length +
    " modelo(s) salvo(s). A prévia quebra as linhas com " +
    W +
    " caracteres, como o chat.";
}
function render() {
  try {
    const s = { mode, pad: $("pad").checked };
    ids.forEach((i) => (s[i] = $(i).value));
    localStorage.setItem("vasc", JSON.stringify(s));
  } catch (e) {}
  document
    .querySelectorAll(".tabs button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === mode));
  $("f-text").classList.toggle("hide", mode === "tpl");
  $("f-tpl").classList.toggle("hide", mode !== "tpl");
  $("h-big").classList.toggle("hide", mode !== "big");
  $("f-my").classList.toggle("hide", mode !== "my");
  $("f-img").classList.toggle("hide", mode !== "img");
  $("thrv").textContent = $("thr").value;
  if (mode === "img") {
    $("f-text").classList.add("hide");
    $("caps").closest("div").classList.add("hide");
  }
  if (mode === "my") {
    $("f-text").classList.add("hide");
    ["fill", "caps", "parts", "pad"].forEach((i) =>
      $(i).closest("div,label").classList.add("hide"),
    );
    renderMy();
    return;
  }
  ["fill", "caps", "parts", "pad"].forEach((i) =>
    $(i).closest("div,label").classList.remove("hide"),
  );
  if (mode === "img") $("caps").closest("div").classList.add("hide");
  const o = build();
  const per = parseInt($("parts").value) || 0;
  const chunks = [];
  if (per > 0 && o.rows.length > 1)
    for (let i = 0; i < o.rows.length; i += per)
      chunks.push(o.rows.slice(i, i + per));
  else chunks.push(o.rows);
  const out = $("parts-out");
  out.innerHTML = "";
  chunks.forEach((c, i) => {
    const nk = $("lnickgame").value.trim(),
      lolp = o.W === 25 && nk && mode !== "my" && i === 0;
    let pre0 = "";
    if (lolp) {
      const used = [...nk].length + 2,
        k = o.W - (used % o.W) + (parseInt($("ladj").value) || 0);
      if (k > 0) pre0 = ($("fill").value || "░").repeat(k);
    }
    const msg = (pre0 ? pre0 + " " : "") + c.join(" ");
    const d = document.createElement("div");
    d.className = "part";
    const h = document.createElement("div");
    h.className = "part-h";
    const b = document.createElement("b");
    b.textContent =
      chunks.length > 1
        ? "Mensagem " +
          (i + 1) +
          " de " +
          chunks.length +
          " · " +
          [...msg].length +
          " caracteres"
        : [...msg].length + " caracteres";
    const btn = document.createElement("button");
    btn.className = "copy";
    btn.textContent = "Copiar";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(msg);
        btn.textContent = "Copiado!";
        btn.classList.add("ok");
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = msg;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          btn.textContent = "Copiado!";
          btn.classList.add("ok");
        } catch (_) {
          btn.textContent = "Selecione e copie";
        }
        ta.remove();
      }
      setTimeout(() => {
        btn.textContent = "Copiar";
        btn.classList.remove("ok");
      }, 1600);
    });
    h.append(b, btn);
    const chat = document.createElement("div");
    chat.className = "chat" + (animNext ? " anim" : "");
    const pre = document.createElement("pre");
    setGrid(
      pre,
      (pre0 ? nk + ": " + pre0 + "\n" : "") +
        (o.rows.length === 1 && o.rows[0].length > o.W
          ? o.rows[0]
          : c.join("\n")),
    );
    chat.append(pre);
    d.append(h, chat);
    out.append(d);
  });
  if (o.warn) {
    const p = document.createElement("p");
    p.className = "warn";
    p.textContent = o.warn;
    out.append(p);
  }
  animNext = false;
  $("meta").textContent =
    o.rows.length +
    " linhas de " +
    o.W +
    " caracteres. Cole tudo de uma vez: o chat quebra sozinho no lugar certo.";
}
$("tpl").innerHTML = tplOptions(
  TPL.filter((t) => t.g !== "l"),
  "v",
);
$("tart").innerHTML = Object.keys(ART)
  .map((k) => '<option value="' + k + '">' + ARTN[k] + "</option>")
  .join("");
try {
  const s = JSON.parse(localStorage.getItem("vasc") || "{}");
  if (s.tpl && TPL.some((t) => t.id === s.tpl && t.g !== "l"))
    $("tpl").value = s.tpl;
} catch (e) {}
const LB = {
  truck: ["Texto na carga (até 3 linhas)", "", "Texto embaixo"],
  art: ["Texto de cima", "", "Texto de baixo"],
  big: ["Texto de cima", "Texto grande", "Texto de baixo"],
  bar: ["Texto de cima", "", "Texto de baixo"],
  search: ["Texto de cima", "O que foi pesquisado", "Texto de baixo"],
};
function setDef() {
  const t = TPL.find((x) => x.id === $("tpl").value) || TPL[0];
  $("ttop").value = t.top || "";
  $("tmid").value = t.mid || "";
  $("tbot").value = t.bot || "";
  $("tpct").value = t.pct ?? 99;
  if (t.art) $("tart").value = t.art;
  const L = LB[t.k];
  $("lt-top").textContent = L[0];
  $("lt-mid").textContent = L[1];
  $("lt-bot").textContent = L[2];
  $("w-mid").classList.toggle("hide", !L[1]);
  $("w-art").classList.toggle("hide", t.k !== "art");
  $("w-pct").classList.toggle("hide", t.k !== "bar");
}
setDef();
["ttop", "tmid", "tbot", "tpct", "tart"].forEach((i) =>
  $(i).addEventListener("input", () => {
    $("tpctv").textContent = $("tpct").value + "%";
    render();
  }),
);
$("tpctv").textContent = $("tpct").value + "%";
$("tpl").addEventListener("change", () => {
  setDef();
  $("tpctv").textContent = $("tpct").value + "%";
  animNext = true;
  render();
});
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    mode = b.dataset.m;
    animNext = true;
    render();
  }),
);
$("myart").addEventListener("input", render);
["lnickgame", "ladj"].forEach((i) => $(i).addEventListener("input", render));
function syncGame() {
  $("f-lolp").classList.toggle("hide", parseInt($("w").value) !== 25);
  document
    .querySelectorAll("#games button")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        b.dataset.w === String(parseInt($("w").value)),
      ),
    );
}
document.querySelectorAll("#games button").forEach((b) =>
  b.addEventListener("click", () => {
    $("w").value = b.dataset.w;
    syncGame();
    animNext = true;
    render();
  }),
);
$("w").addEventListener("input", syncGame);
syncGame();
$("imgf").addEventListener("change", (e) => loadImg(e.target.files[0]));
["thr", "istyle", "ih", "inv", "dith"].forEach((i) =>
  $(i).addEventListener("input", render),
);
const dz = $("drop");
["dragenter", "dragover"].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.add("on");
  }),
);
["dragleave", "drop"].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.remove("on");
  }),
);
dz.addEventListener("drop", (e) => loadImg(e.dataTransfer.files[0]));
$("mysave").addEventListener("click", () => {
  const t = $("myart")
    .value.replace(/\s*\n\s*/g, " ")
    .trim();
  if (!t) {
    $("myart").focus();
    return;
  }
  MY.unshift({
    n: $("myname").value.trim() || "Modelo " + (MY.length + 1),
    t,
  });
  saveMy();
  $("myart").value = "";
  $("myname").value = "";
  render();
});
ids
  .filter((i) => i !== "tpl")
  .concat("pad")
  .forEach((i) => $(i).addEventListener("input", render));
render();
