import { glyphs } from "../data/glyphs.js";

// Iterate over code points to keep surrogate pairs intact.
export const lengthOf = (text) => [...text].length;

export function center(text, width, fill = " ") {
  const cells = [...text].slice(0, width);
  const spaces = width - cells.length;
  return (
    fill.repeat(Math.floor(spaces / 2)) +
    cells.join("") +
    fill.repeat(Math.ceil(spaces / 2))
  );
}

export function wrapWords(text, limit) {
  if (!Number.isInteger(limit) || limit < 1)
    throw new RangeError("Largura inválida");
  const rows = [];
  let line = "";
  for (const word of text.trim().split(/\s+/u)) {
    const chars = [...word];
    if (line && lengthOf(line) + 1 + chars.length > limit) {
      rows.push(line);
      line = "";
    }
    let offset = 0;
    while (chars.length - offset > limit) {
      rows.push(chars.slice(offset, offset + limit).join(""));
      offset += limit;
    }
    line += (line ? " " : "") + chars.slice(offset).join("");
  }
  if (line) rows.push(line);
  return rows;
}

export function caption(text = "", width) {
  if (!text.trim()) return [];
  return text
    .trim()
    .split("\n")
    .flatMap((line) => (line.trim() ? wrapWords(line, width - 2) : [""]));
}

export function separate(...groups) {
  const nonempty = groups.filter((group) => group.length);
  return nonempty.flatMap((group, i) => (i ? ["", ...group] : group));
}

function letterRows(word) {
  const letters = [...word].map((char) => glyphs[char] ?? glyphs["?"]);
  return [0, 1, 2].map((index) =>
    letters.map((glyph) => glyph[index]).join("░"),
  );
}

export function largeLetters(text, width) {
  const words = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim()
    .split(/\s+/u);
  const rows = [];
  let line = "",
    warning = "";
  const fits = (word) => letterRows(word)[0].length <= width;
  for (const word of words) {
    const joined = line ? line + " " + word : word;
    if (fits(joined)) {
      line = joined;
      continue;
    }
    if (line) rows.push(letterRows(line));
    line = "";
    for (const char of word) {
      if (line && !fits(line + char)) {
        rows.push(letterRows(line));
        line = "";
        warning =
          "Uma palavra ficou larga demais e foi dividida em duas linhas.";
      }
      line += char;
    }
  }
  if (line) rows.push(letterRows(line));
  return { rows: separate(...rows), warning };
}
