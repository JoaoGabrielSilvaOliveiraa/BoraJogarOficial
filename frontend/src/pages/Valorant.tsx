import { useEffect, useState } from "react";
import { drawingNames } from "../data/drawings.js";
import {
  boundedNumber,
  buildArt,
  privatePrefix,
  splitChat,
} from "../domain/chat.js";
import { read, save, storageKeys } from "../services/storage.js";
import {
  useModels,
  Preview,
  SelectModel,
  ToolHeading,
} from "../components/Editor";
import { Tabs } from "../components/Shared";
import { Saved } from "../components/Saved";
import { useImage } from "../components/ImageInput";
import type { Template } from "../types";

const modes: [string, string][] = [
  ["tpl", "Modelos"],
  ["big", "Letras"],
  ["box", "Faixa"],
  ["img", "Imagem"],
  ["my", "Salvos"],
];
const featured = [
  "truck",
  "lixo",
  "ace",
  "bj",
  "train",
  "bot",
  "mvp",
  "diff",
  "nt",
  "bronze",
  "trophy",
  "spike",
  "skull",
  "clutch",
  "onetap",
  "rat",
  "joia",
  "chora",
];
const initial = read(storageKeys.settings, {});
export function Valorant() {
  const models = useModels("valorant");
  const [mode, setMode] = useState<string>(() =>
    modes.some(([key]) => key === initial.mode) ? initial.mode : "tpl",
  );
  const [template, setTemplate] = useState<Template>(
    () =>
      models.find((t) => t.id === initial.tpl) ??
      models[0] ?? {
        id: "",
        name: "",
        type: "big",
        category: "",
        game: "valorant",
      },
  );
  const [text, setText] = useState<string>(initial.txt ?? "bora jogar");
  const [size, setSize] = useState<string>(initial.w ?? "26");
  const [fill, setFill] = useState<string>(initial.fill ?? "░");
  const [keepCase, setCase] = useState(initial.caps === "keep");
  const [pad, setPad] = useState<boolean>(initial.pad ?? true);
  const [lines, setLines] = useState<string>(initial.parts ?? "0");
  const [nick, setNick] = useState<string>(initial.lnickgame ?? "");
  const [adjust, setAdjust] = useState<string>(initial.ladj ?? "0");
  const width = boundedNumber(size, 10, 60, 26);
  const image = useImage(width);
  useEffect(() => {
    save(storageKeys.settings, {
      mode,
      tpl: template.id,
      txt: text,
      w: size,
      fill,
      caps: keepCase ? "keep" : "up",
      pad,
      parts: lines,
      lnickgame: nick,
      ladj: adjust,
    });
  }, [mode, template.id, text, size, fill, keepCase, pad, lines, nick, adjust]);
  const options = {
    mode: mode === "my" ? "box" : mode,
    template,
    text,
    width,
    keepCase,
    fill,
    pad,
    imageRows: image.rows,
  };
  const { rows, warning } = buildArt(options);
  const prefix = width === 25 ? privatePrefix(nick.trim(), adjust, fill) : "";
  const parts = splitChat(rows, lines, prefix, nick.trim());
  return (
    <div className="wrap workspace">
      <ToolHeading />
      <div className="lol-tabs" role="group" aria-label="Modo">
        {modes.map(([key, name]) => (
          <button
            key={key}
            aria-pressed={key === mode}
            onClick={() => setMode(key)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="app" id="settings">
        {mode === "my" ? (
          <Saved width={width} />
        ) : (
          <>
            <section className="glass">
              {mode === "tpl" &&
                (models.length ? (
                  <>
                    <SelectModel
                      models={models}
                      item={template}
                      select={setTemplate}
                    />
                    <label>
                      {template.type === "truck"
                        ? "Texto na carga"
                        : "Texto de cima"}
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={template.top ?? ""}
                        onChange={(e) =>
                          setTemplate({ ...template, top: e.target.value })
                        }
                      />
                    </label>
                    {["big", "search"].includes(template.type) && (
                      <label>
                        {template.type === "search"
                          ? "Pesquisa"
                          : "Texto grande"}
                        <input
                          type="text"
                          maxLength={40}
                          value={template.middle ?? ""}
                          onChange={(e) =>
                            setTemplate({ ...template, middle: e.target.value })
                          }
                        />
                      </label>
                    )}
                    {template.type === "art" && (
                      <label>
                        Desenho
                        <select
                          value={template.art}
                          onChange={(e) =>
                            setTemplate({ ...template, art: e.target.value })
                          }
                        >
                          {Object.entries(drawingNames).map(([key, name]) => (
                            <option key={key} value={key}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {template.type === "bar" && (
                      <label>
                        Progresso · {template.progress}%
                        <input
                          type="range"
                          value={template.progress}
                          onChange={(e) =>
                            setTemplate({
                              ...template,
                              progress: +e.target.value,
                            })
                          }
                        />
                      </label>
                    )}
                    <label>
                      Texto de baixo
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={template.bottom ?? ""}
                        onChange={(e) =>
                          setTemplate({ ...template, bottom: e.target.value })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <p>Nenhum modelo disponível. Experimente o modo Letras.</p>
                ))}
              {["big", "box"].includes(mode) && (
                <label>
                  Texto
                  <input
                    type="text"
                    maxLength={200}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </label>
              )}
              {mode === "img" && image.controls}
              <details>
                <summary>Ajustes do chat</summary>
                <Tabs
                  label="Jogo"
                  value={size}
                  change={setSize}
                  items={[
                    ["26", "Valorant"],
                    ["25", "LoL (cliente)"],
                  ]}
                />
                <div className="row">
                  <label>
                    Largura
                    <input
                      type="number"
                      min={10}
                      max={60}
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                    />
                  </label>
                  <label>
                    Preenchimento
                    <select
                      value={fill}
                      onChange={(e) => setFill(e.target.value)}
                    >
                      {["░", "▒", "▓", "─"].map((char) => (
                        <option key={char}>{char}</option>
                      ))}
                      <option value={"\u200b"}>Invisível</option>
                    </select>
                  </label>
                </div>
                {width === 25 && (
                  <div className="row">
                    <label>
                      Nick no privado
                      <input
                        type="text"
                        maxLength={40}
                        value={nick}
                        onChange={(e) => setNick(e.target.value)}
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
                  </div>
                )}
                <label>
                  Linhas por mensagem
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={lines}
                    onChange={(e) => setLines(e.target.value)}
                  />
                </label>
                <p className="hint">Zero mantém todas as linhas juntas.</p>
                {["tpl", "box"].includes(mode) && (
                  <label className="chk">
                    <input
                      type="checkbox"
                      checked={keepCase}
                      onChange={(e) => setCase(e.target.checked)}
                    />
                    Manter maiúsculas e minúsculas
                  </label>
                )}
                <label className="chk">
                  <input
                    type="checkbox"
                    checked={pad}
                    onChange={(e) => setPad(e.target.checked)}
                  />
                  Linha vazia em cima e embaixo
                </label>
              </details>
            </section>
            <section className="glass out" aria-live="polite">
              <h3>Como fica no chat</h3>
              <p className="meta">
                {rows.length} linhas de {width} caracteres
              </p>
              {warning && <p className="warn">{warning}</p>}
              {!warning && !rows.length && (
                <p>
                  {mode === "img"
                    ? "Escolha uma imagem ou ajuste o contraste."
                    : "Escreva uma mensagem."}
                </p>
              )}
              {parts.map((part, i) => (
                <Preview
                  key={i}
                  {...part}
                  width={width}
                  share={mode !== "img" && !prefix}
                  title={parts.length > 1 ? "Parte " + (i + 1) : ""}
                />
              ))}
              <p className="hint">
                A prévia é aproximada. Se a arte ficar torta no chat, reduza a
                largura em um ou dois caracteres.
              </p>
            </section>
          </>
        )}
      </div>
      <section id="recursos" className="collection">
        <h2>
          Modelos <span className="gold">prontos</span>
        </h2>
        <div className="gallery">
          {featured.map((id) => {
            const item = models.find((t) => t.id === id);
            if (!item) return null;
            const result = buildArt({
              ...options,
              mode: "tpl",
              template: item,
              width: 26,
              pad: false,
            });
            return (
              <button
                key={id}
                className="example"
                onClick={() => {
                  setTemplate(item);
                  setMode("tpl");
                  document.getElementById("settings")?.scrollIntoView();
                }}
              >
                <span>{item.name}</span>
                <pre>{result.rows.join("\n")}</pre>
              </button>
            );
          })}
        </div>
      </section>
      <section id="como">
        <h2>Como usar</h2>
        <p>
          Escolha uma arte, edite e copie. Cole no chat uma mensagem de cada
          vez. Se o jogo cortar o texto, separe em partes nos ajustes.
        </p>
      </section>
    </div>
  );
}
