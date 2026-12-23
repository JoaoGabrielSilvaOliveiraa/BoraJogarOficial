import {
  center,
  caption,
  largeLetters,
  separate,
  lengthOf,
  wrapWords,
} from "./text.js";
import { buildTemplate, templateBody } from "./templates.js";

export const LOL_WIDTH = 25;
export const LOL_LIMIT = 200;
export function boundedNumber(value, min, max, fallback = 0) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : fallback;
}
export function privatePrefix(nick, adjustment, fill = "░") {
  if (!nick) return "";
  const size = (lengthOf(nick) + 2) % LOL_WIDTH;
  const padding =
    ((LOL_WIDTH - size) % LOL_WIDTH) + boundedNumber(adjustment, -20, 20);
  return fill.repeat(Math.max(0, padding));
}

function normalizeTemplate(template, keepCase) {
  const format = (value) =>
    keepCase ? value || "" : (value || "").toUpperCase();
  return {
    ...template,
    top: format(template.top),
    middle: format(template.middle),
    bottom: format(template.bottom),
  };
}

export function buildArt({
  mode,
  template,
  text = "",
  width,
  keepCase,
  fill = "░",
  pad,
  imageRows = /** @type {string[]} */ ([]),
}) {
  let result;
  switch (mode) {
    case "big":
      result = largeLetters(text, width);
      break;
    case "box":
      result = {
        rows: wrapWords(keepCase ? text : text.toUpperCase(), width - 2),
      };
      break;
    case "img":
      result = { rows: imageRows };
      break;
    case "tpl":
      result = buildTemplate(normalizeTemplate(template, keepCase), width);
      break;
    default:
      throw new Error("Modo desconhecido");
  }
  const rows =
    pad && result.rows.length ? ["", ...result.rows, ""] : result.rows;
  return {
    rows: rows.map((row) => center(row, width).replace(/[ ░]/gu, fill)),
    warning: result.warning,
  };
}

export function splitChat(rows, perMessage, prefix = "", nick = "") {
  const size = boundedNumber(perMessage, 0, 60) || rows.length;
  const parts = [];
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const padded = i === 0 && prefix;
    parts.push({
      message: (padded ? prefix + " " : "") + chunk.join(" "),
      preview: (padded ? nick + ": " + prefix + "\n" : "") + chunk.join("\n"),
    });
  }
  return parts;
}

export function buildLeague({ template, nick = "", adjustment = 0 }) {
  const fields = normalizeTemplate(template, false);
  const prefix = privatePrefix(nick, adjustment);
  const available = LOL_LIMIT - (prefix ? lengthOf(prefix) + 1 : 0);
  const maxLines = Math.floor((available + 1) / (LOL_WIDTH + 1));
  const body = templateBody(fields, LOL_WIDTH);
  const top = caption(fields.top, LOL_WIDTH);
  const bottom = caption(fields.bottom, LOL_WIDTH);
  // Drop optional spacing first. Never truncate a caption to make it fit.
  let rows = separate(top, body.rows, bottom);
  if (rows.length > maxLines) rows = [...top, ...body.rows, ...bottom];
  if (!rows.length)
    return {
      rows,
      message: "",
      preview: "",
      tooLong: false,
      warning: "Escreva uma mensagem primeiro.",
    };
  if (rows.length + 2 <= maxLines) rows = ["", ...rows, ""];
  rows = rows.map((row) => center(row, LOL_WIDTH).replaceAll(" ", "░"));
  const [part] = splitChat(rows, 0, prefix, nick);
  const tooLong = lengthOf(part.message) > LOL_LIMIT;
  const warning = tooLong
    ? "Passou de 200 caracteres. Encurte o texto antes de copiar."
    : body.warning;
  return { ...part, rows, warning, tooLong };
}
