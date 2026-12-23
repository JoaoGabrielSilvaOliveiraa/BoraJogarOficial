import { drawings } from "../data/drawings.js";
import { templates } from "../data/templates.js";
import {
  center,
  caption,
  wrapWords,
  largeLetters,
  separate,
  lengthOf,
} from "./text.js";

function truck(text, width) {
  // The wheels need 18 columns. Never pass a zero width to wrapWords.
  if (width < 18)
    return {
      rows: [],
      warning: "O caminhão precisa de pelo menos 18 caracteres por linha.",
    };
  const space = width - 10;
  const load = text.split("\n").flatMap((line) => wrapWords(line, space));
  while (load.length < 2) load.push("");
  const body = load.map(
    (line, i) => (i ? "▄▄▄▌▐██▌█" : "───▄▄██▌█") + center(line, space) + "▌",
  );
  return {
    rows: [
      "──────▄▌▐" + "▀".repeat(space) + "▌",
      ...body,
      "███████▌█" + "▄".repeat(space) + "▌",
      "▀(⊙)▀▀▀▀(⊙)(⊙)" + "▀".repeat(width - 18) + "(⊙)▀",
    ],
  };
}

export function templateBody(template, width) {
  const { type, art, middle = "", top = "", progress = 0 } = template;
  switch (type) {
    case "truck":
      return truck(top, width);
    case "art": {
      const drawing = drawings[art];
      const size = Math.max(...drawing.map(lengthOf));
      if (size > width)
        return {
          rows: [],
          warning: "Aumente a largura para pelo menos " + size + " caracteres.",
        };
      return { rows: drawing.map((row) => row.padEnd(size)) };
    }
    case "bar": {
      const percentage = Math.min(100, Math.max(0, Math.round(progress) || 0));
      const length = Math.min(width - 8, 18);
      const done = Math.round((length * percentage) / 100);
      return {
        rows: [
          "▇".repeat(done) + "▢".repeat(length - done) + " " + percentage + "%",
        ],
      };
    }
    case "search": {
      const space = width - 6;
      return {
        rows: [
          "┌" + "─".repeat(space) + "┐",
          "│" + center(middle, space) + "│",
          "└" + "─".repeat(space) + "┘",
        ],
        warning:
          lengthOf(middle) > space
            ? "A pesquisa foi encurtada para caber na linha."
            : "",
      };
    }
    case "big":
      return largeLetters(middle, width);
    default:
      throw new Error("Tipo de modelo inválido");
  }
}

export function buildTemplate(template, width) {
  const body = templateBody(template, width);
  if (!body.rows.length && body.warning) return body;
  const top = template.type === "truck" ? [] : caption(template.top, width);
  return {
    rows: separate(top, body.rows, caption(template.bottom, width)),
    warning: body.warning,
  };
}

/** @param {string} game @param {import("../types").Template[]} [catalog] */
export function templatesFor(game, catalog = templates) {
  return catalog.filter((template) => {
    if (template.game !== "both" && template.game !== game) return false;
    if (game !== "lol") return true;
    if (["truck", "search"].includes(template.type)) return false;
    const body = templateBody(template, 25);
    return !body.warning && body.rows.length <= 5;
  });
}
