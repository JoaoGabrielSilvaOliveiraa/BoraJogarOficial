import test from "node:test";
import assert from "node:assert/strict";
import { templates } from "../src/data/templates.js";
import { templatesFor } from "../src/domain/templates.js";
import {
  buildArt,
  buildLeague,
  splitChat,
  privatePrefix,
  LOL_LIMIT,
} from "../src/domain/chat.js";
import { largeLetters, lengthOf, wrapWords } from "../src/domain/text.js";
import {
  makeFace,
  makePhrase,
  pickAnother,
} from "../src/domain/reactions.js";
import { imageToRows, thresholdFor } from "../src/domain/image.js";

const valorant = templatesFor("valorant");
const league = templatesFor("lol");

test("Todos os 72 modelos originais aparecem em pelo menos um jogo", () => {
  assert.ok(templates.length >= 72);
  assert.equal(
    new Set([...valorant, ...league].map((item) => item.id)).size,
    templates.length,
  );
  assert.ok(valorant.every((item) => item.game !== "lol"));
  assert.ok(league.every((item) => item.game !== "valorant"));
});

test("Cada modelo de Valorant gera arte em 26 colunas", () => {
  for (const template of valorant) {
    const { rows } = buildArt({ mode: "tpl", template, width: 26, pad: true });
    assert.ok(rows.length > 2, template.name);
    assert.ok(rows.every((row) => lengthOf(row) === 26));
  }
});

test("Caminhão em 10 colunas devolve um aviso sem travar", () => {
  const template = templates.find((model) => model.id === "truck");
  const result = buildArt({ mode: "tpl", template, width: 10, pad: true });
  assert.match(result.warning, /18/);
  assert.deepEqual(result.rows, []);
  assert.throws(() => wrapWords("teste", 0), RangeError);
});

test("Larguras alternativas de 10 a 60 não estouram as linhas", () => {
  for (const template of valorant) {
    for (let width = 10; width <= 60; width++) {
      const { rows, warning } = buildArt({ mode: "tpl", template, width });
      assert.ok(rows.length || warning);
      assert.ok(rows.every((line) => lengthOf(line) === width));
    }
  }
});

test("Letras grandes aceitam acentos, palavras longas e linhas em branco", () => {
  assert.deepEqual(largeLetters("João", 26), largeLetters("JOAO", 26));
  assert.ok(largeLetters("grandíssimo", 10).warning);
  assert.deepEqual(largeLetters(" ", 26).rows, []);
});

test("Faixa mantém caixa e emoji ao quebrar palavras", () => {
  assert.deepEqual(wrapWords("ABC🐉DEF", 4), ["ABC🐉", "DEF"]);
  const { rows } = buildArt({
    mode: "box",
    text: "Jeen",
    width: 10,
    fill: "▒",
    keepCase: true,
  });
  assert.deepEqual(rows, ["▒▒▒Jeen▒▒▒"]);
});

test("Divisão não perde partes nem inclui o nick na cópia", () => {
  const rows = ["aa", "bb", "cc"];
  const chunks = splitChat(rows, 2, "░", "Dio");
  assert.equal(chunks[0].message, "░ aa bb");
  assert.equal(chunks[0].preview, "Dio: ░\naa\nbb");
  assert.equal(chunks[1].message, "cc");
  assert.equal(splitChat(rows, 0).length, 1);
  assert.deepEqual(splitChat([], 0), []);
});

test("Os modelos de LoL cabem no lobby e alinham em 25 colunas", () => {
  for (const template of league) {
    const { rows, message } = buildLeague({ template });
    assert.ok(rows.length && rows.every((line) => lengthOf(line) === 25));
    assert.ok(lengthOf(message) <= LOL_LIMIT, template.name);
  }
});

test("O alinhamento do privado respeita o ajuste e o limite", () => {
  assert.equal(privatePrefix("Dio", -2).length, 18);
  assert.equal(privatePrefix("A".repeat(23), 0).length, 0);
  const { message, preview } = buildLeague({
    template: { type: "big", middle: "GG" },
    nick: "Dio",
  });
  assert.ok(preview.startsWith("Dio: "));
  assert.ok(!message.includes("Dio"));
  assert.ok(lengthOf(message) <= LOL_LIMIT);
  const tooBig = buildLeague({
    template: {
      type: "big",
      middle: "WWWWWWWWWWWW",
      top: "TOP",
      bottom: "BOT",
    },
  });
  assert.equal(tooBig.tooLong, true);
  assert.ok(tooBig.warning.includes("200"));
});

test("Conversão de preto, branco e transparência com meio bloco", () => {
  const data = new Uint8ClampedArray([
    0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 0, 0, 0, 0, 255,
  ]);
  const pixels = { data, width: 2, height: 2 };
  const options = {
    threshold: thresholdFor(data),
    half: true,
    invert: false,
    dither: false,
  };
  assert.deepEqual(imageToRows(pixels, options), ["▀▄"]);
  assert.deepEqual(imageToRows(pixels, { ...options, invert: true }), ["▄▀"]);
  assert.deepEqual(
    imageToRows(pixels, { ...options, dither: true, half: false }),
    ["█░", "░█"],
  );
});

test("Frases tratam o nick como texto e o sorteio evita repetição", () => {
  assert.equal(
    makePhrase("{nick} escolheu {champ}", "$&", "Ahri", false),
    "$& escolheu Ahri",
  );
  assert.equal(pickAnother(["a", "b"], "a"), "b");
  assert.equal(makeFace("•", "_", "( )", "🔥"), "(•_•) 🔥");
});
