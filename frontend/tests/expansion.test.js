import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { runInNewContext, Script } from "node:vm";
const read = (name) => readFileSync(name, "utf8");
const publicFiles = readdirSync("public", { recursive: true });

test("All standalone scripts compile", () => {
  for (const name of publicFiles.filter((x) => x.endsWith(".js")))
    new Script(read("public/" + name), { filename: name });
});
test("The account is ready before sounds and progress start on every new page", () => {
  for (const name of publicFiles.filter((x) => x.endsWith(".html"))) {
    const page = read("public/" + name);
    assert.match(
      page,
      /nucleo\/base\.js[^]*nucleo\/conta\.js[^]*nucleo\/sons\.js[^]*nucleo\/efeitos\.js[^]*nucleo\/segredos\.js/,
    );
    for (const m of page.matchAll(/(?:src|href)="([^"#?]+)/g)) {
      const path = m[1].replace(/^\//, "");
      if (!path || /^(https?:|api\/|data:)/.test(path)) continue;
      assert.ok(
        existsSync("public/" + path) || existsSync(path),
        name + " missing " + path,
      );
    }
  }
});
test("Every achievement has an audio cue and unlock event", () => {
  const source = read("public/assets/js/nucleo/segredos.js");
  const ids = JSON.parse(read("src/data/secrets.json"))
    .map((x) => x[0])
    .sort();
  assert.equal(new Set(ids).size, 26);
  for (const method of ["cue", "segredo"]) {
    const matches = [
      ...source.matchAll(
        new RegExp("BJ\\." + method + '\\(\\s*"([^"]+)"', "g"),
      ),
    ].map((x) => x[1]);
    assert.deepEqual(matches.sort(), ids);
  }
});
test("Offline practice has deterministic targets and scoring", () => {
  const BJ = {};
  runInNewContext(read("public/assets/js/ferramentas/testes-regras.js"), {
    BJ,
  });
  const { alvosDaMira, esperasDoReflexo, pontosDaMira } = BJ.testesRegras;
  assert.deepEqual(alvosDaMira(99), alvosDaMira(99));
  assert.equal(alvosDaMira(99).length, 30);
  assert.equal(esperasDoReflexo(99).length, 5);
  assert.equal(pontosDaMira(200, 1), 500);
});
test("ACE, PENTAKILL, ZA WARUDO and ROAD ROLLER are bundled on the connected and offline sites", () => {
  const s = read("public/assets/js/nucleo/sons.js");
  for (const key of ["ace", "penta", "zawarudo", "roadroller"]) {
    const path = "/assets/audio/" + key + ".mp3";
    assert.ok(s.includes(path));
    assert.ok(readFileSync("public" + path).length > 10000);
  }
});

// Exercise the real keyboard/form gate with deterministic time, no browser dependencies.
function setupGate() {
  const calls = [];
  const keys = [];
  const timers = new Map();
  let now = 0,
    index = 0,
    playing = false;
  const noop = () => {};
  const BJ = {
    still: true,
    clearEggEffects: noop,
    clipPlaying: () => playing,
    cue: (id) => calls.push(id),
    stopSounds: () => {
      playing = false;
    },
    sfx: (id) => calls.push(id),
    announce: noop,
    burst: noop,
    flash: noop,
    shake: noop,
    segredo: noop,
  };
  runInNewContext(read("public/assets/js/nucleo/segredos.js"), {
    BJ,
    AbortController,
    innerHeight: 600,
    innerWidth: 900,
    performance: { now: () => now },
    document: { getElementById: () => null, addEventListener: noop },
    addEventListener(type, fn) {
      if (type === "keydown") keys.push(fn);
    },
    setTimeout(fn, delay) {
      timers.set(++index, { fn, at: now + delay });
      return index;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  });
  return {
    calls,
    eggs: BJ.eggs,
    play(value) {
      playing = value;
    },
    type(word) {
      for (const key of word === "Escape" ? [word] : word)
        for (const fn of keys) fn({ key, target: {} });
    },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        now = next[1].at;
        timers.delete(next[0]);
        next[1].fn();
      }
      now = end;
    },
  };
}

test("Keyboard and form share one lock until sound and cooldown finish", () => {
  const g = setupGate();
  g.type("ace");
  g.play(true);
  g.eggs.penta();
  g.advance(3600);
  g.type("gg");
  g.play(false);
  g.advance(200);
  g.eggs.penta();
  assert.deepEqual(g.calls, ["ace"]);
  g.advance(300);
  g.eggs.penta();
  assert.deepEqual(g.calls, ["ace", "penta"]);
  assert.equal(Object.hasOwn(g.eggs, "roadroller"), false);
});
test("Esc cancels deferred cues and permits the next secret", () => {
  const g = setupGate();
  g.eggs.spike();
  g.type("ace");
  g.type("Escape");
  g.eggs.creeper();
  g.type("Escape");
  g.type("ace");
  g.advance(8000);
  assert.deepEqual(g.calls, ["spike", "beep", "creeper", "ace"]);
});
