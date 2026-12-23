import { faces } from "../data/phrases.js";

export function makePhrase(pattern, nick, champion, withFace) {
  const values = {
    nick: nick.trim() || "mano",
    champ: champion.trim() || "esse campeão",
  };
  const phrase = pattern.replace(/\{(nick|champ)\}/g, (_, key) => values[key]);
  if (!withFace) return phrase;
  const index =
    [...phrase].reduce((sum, char) => sum + char.codePointAt(0), 0) %
    faces.length;
  return phrase + " " + faces[index];
}
export function makeFace(eye, mouth, frame, extra) {
  const face = eye + mouth + eye;
  let result = face;
  if (frame.startsWith("┬")) result = "┬┴┬┴┤(" + eye + mouth + "├┬┴┬┴";
  else if (frame !== "nenhum") result = frame.replace(" ", face);
  return extra === "nada" ? result : result + " " + extra;
}
export function pickAnother(options, current) {
  const remaining = options.filter((item) => item !== current);
  if (!remaining.length) return current;
  return remaining[Math.floor(Math.random() * remaining.length)];
}
