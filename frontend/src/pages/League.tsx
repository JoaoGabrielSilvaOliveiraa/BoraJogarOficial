import { useState } from "react";
import {
  Preview,
  SelectModel,
  ToolHeading,
  useModels,
} from "../components/Editor";
import { Tabs } from "../components/Shared";
import { Phrases, Emotes } from "../components/Reactions";
import { Tips } from "../components/Tips";
import { read, save, storageKeys } from "../services/storage.js";
import { buildLeague, LOL_WIDTH, LOL_LIMIT } from "../domain/chat.js";
import type { Template } from "../types";
const modes = [
  ["asc", "ASCII no lobby"],
  ["priv", "ASCII no privado"],
  ["emo", "Emotes"],
  ["phrase", "Frases rápidas"],
  ["tips", "Dicas da partida"],
];
export function League() {
  const models = useModels("lol");
  const [mode, setMode] = useState("asc");
  const [kind, setKind] = useState(models.length ? "tpl" : "big");
  const [item, setItem] = useState<Template>(
    models[0] ?? {
      id: "",
      name: "",
      type: "big",
      middle: "GG",
      category: "",
      game: "lol",
    },
  );
  const [nick, setNick] = useState<string>(read(storageKeys.nick, ""));
  const [adjust, setAdjust] = useState("0");
  const privateChat = mode === "priv";
  const result = buildLeague({
    template: kind === "tpl" ? item : { ...item, type: "big" },
    nick: privateChat ? nick.trim() : "",
    adjustment: +adjust,
  });
  return (
    <div className="wrap workspace">
      <ToolHeading lol />
      <div className="lol-tabs" role="group" aria-label="Seção">
        {modes.map(([id, name]) => (
          <button
            key={id}
            aria-pressed={id === mode}
            onClick={() => setMode(id)}
          >
            {name}
          </button>
        ))}
      </div>
      {mode === "emo" ? (
        <Emotes />
      ) : mode === "phrase" ? (
        <Phrases />
      ) : mode === "tips" ? (
        <Tips />
      ) : (
        <div className="meme">
          <section className="glass">
            {models.length > 0 && (
              <Tabs
                label="Tipo de arte"
                value={kind}
                change={(value) => {
                  setKind(value);
                  if (value === "big")
                    setItem({ ...item, middle: item.middle || "GG" });
                  else
                    setItem(models.find((t) => t.id === item.id) ?? models[0]);
                }}
                items={[
                  ["tpl", "Modelo"],
                  ["big", "Letras grandes"],
                ]}
              />
            )}
            {kind === "tpl" && (
              <SelectModel models={models} item={item} select={setItem} />
            )}
            {(kind === "big" || item.type === "big") && (
              <label>
                Texto grande
                <input
                  type="text"
                  value={item.middle ?? ""}
                  maxLength={12}
                  onChange={(e) => setItem({ ...item, middle: e.target.value })}
                />
              </label>
            )}
            <label>
              Texto de cima
              <input
                type="text"
                maxLength={23}
                value={item.top ?? ""}
                onChange={(e) => setItem({ ...item, top: e.target.value })}
              />
            </label>
            <label>
              Texto de baixo
              <input
                type="text"
                maxLength={23}
                value={item.bottom ?? ""}
                onChange={(e) => setItem({ ...item, bottom: e.target.value })}
              />
            </label>
            {privateChat ? (
              <>
                <label>
                  Seu nick no jogo
                  <input
                    type="text"
                    maxLength={40}
                    value={nick}
                    onChange={(e) => {
                      setNick(e.target.value);
                      save(storageKeys.nick, e.target.value);
                    }}
                  />
                </label>
                <label>
                  Ajuste fino
                  <input
                    type="number"
                    min={-20}
                    max={20}
                    value={adjust}
                    onChange={(e) => setAdjust(e.target.value)}
                  />
                </label>
                <p className="hint">
                  O nick entra só na prévia. A primeira linha recebe o
                  preenchimento que alinha a arte no privado.
                </p>
              </>
            ) : (
              <p className="hint">
                Cole no lobby, na seleção de campeões ou no pós-jogo.
              </p>
            )}
          </section>
          <section className="glass" aria-live="polite">
            <h3>Como fica no chat</h3>
            <p className="meta">
              {result.rows.length} linhas · Limite de {LOL_LIMIT} caracteres
            </p>
            <Preview
              message={result.message}
              preview={result.preview}
              width={LOL_WIDTH}
              disabled={result.tooLong}
              share={!privateChat}
            />
            {result.warning && <p className="warn">{result.warning}</p>}
          </section>
        </div>
      )}
    </div>
  );
}
