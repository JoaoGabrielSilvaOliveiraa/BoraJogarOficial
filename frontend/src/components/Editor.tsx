import { useState, useEffect } from "react";
import { useSite, Copy, onError, Icon } from "./Shared";
import { request } from "../services/api";
import { read, save } from "../services/storage.js";
import { lengthOf } from "../domain/text.js";
import { templatesFor } from "../domain/templates.js";
import { toast } from "../ui/feedback.js";
import type { Template } from "../types";

export function useModels(game: string) {
  const { catalog } = useSite();
  return templatesFor(game, catalog) as Template[];
}

export function ToolHeading({ lol = false }: { lol?: boolean }) {
  const { connected } = useSite();
  return (
    <div className="tool-head">
      <div>
        <div className="kicker">
          <Icon name={lol ? "leagueoflegends" : "valorant"} />
          Gerador de chat
        </div>
        <h1>{lol ? "League of Legends" : "Valorant"}</h1>
        <p>
          {lol
            ? "Artes pro lobby e pro privado de até 200 caracteres."
            : "Monte sua arte em blocos, copie e cole no chat do jogo."}
        </p>
      </div>
      <div className="btns">
        {connected && (
          <a className="btn ghost" href="/galeria.html">
            Galeria
          </a>
        )}
        <a className="btn ghost" href={lol ? "/valorant.html" : "/lol.html"}>
          <Icon name="gamepad" />
          {lol ? "Valorant" : "League of Legends"}
        </a>
      </div>
    </div>
  );
}

export function SelectModel({
  models,
  item,
  select,
}: {
  models: Template[];
  item: Template;
  select: (t: Template) => void;
}) {
  const { session } = useSite();
  const [favorites, setFavorites] = useState<string[]>(() =>
    session.user ? [] : read("bj-stars", []),
  );
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (session.user)
      request<string[]>("favorites").then(setFavorites).catch(onError);
  }, [session.user]);
  const chosen = favorites.includes(item.id);
  async function toggle() {
    setBusy(true);
    try {
      const next = chosen
        ? favorites.filter((id) => id !== item.id)
        : [...favorites, item.id];
      if (session.user)
        await request("favorites/" + item.id, chosen ? "DELETE" : "PUT");
      else if (!save("bj-stars", next))
        throw Error("Sem acesso ao armazenamento local.");
      setFavorites(next);
      toast(
        chosen
          ? "Removido dos favoritos."
          : session.user
            ? "Salvo na sua conta."
            : "Salvo neste navegador.",
      );
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  }
  const groups = [...new Set(models.map((t) => t.category))];
  const saved = models.filter((t) => favorites.includes(t.id));
  return (
    <div>
      <label htmlFor="template">Modelo</label>
      <div className="model-row">
        <select
          id="template"
          value={item.id}
          onChange={(e) => select(models.find((t) => t.id === e.target.value)!)}
        >
          {saved.length > 0 && (
            <optgroup label="Favoritos">
              {saved.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
          )}
          {groups.map((category) => (
            <optgroup key={category} label={category}>
              {models
                .filter(
                  (t) => t.category === category && !favorites.includes(t.id),
                )
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <button
          className="del star"
          title={chosen ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          aria-pressed={chosen}
          aria-label="Favorito"
          disabled={busy}
          onClick={toggle}
        >
          {chosen ? "★" : "☆"}
        </button>
      </div>
    </div>
  );
}

export function Preview({
  message,
  preview,
  title = "",
  width,
  disabled = false,
  share = true,
}: {
  message: string;
  preview: string;
  title?: string;
  width: number;
  disabled?: boolean;
  share?: boolean;
}) {
  const { session } = useSite();
  const [publishing, setPublishing] = useState(false);
  const [name, setName] = useState("");
  async function publish() {
    try {
      await request("arts", "POST", { title: name, content: message, width });
      toast("Arte publicada na galeria.");
      setName("");
      setPublishing(false);
    } catch (error) {
      onError(error);
    }
  }
  return (
    <section className="part">
      <div className="part-h">
        <b>
          {title && title + " · "}
          {lengthOf(message)} caracteres
        </b>
        <div className="btns">
          {session.user &&
            share &&
            !disabled &&
            message &&
            message.length <= 2000 && (
              <button
                className="del"
                onClick={() => setPublishing(!publishing)}
              >
                Publicar
              </button>
            )}
          <Copy text={message} disabled={disabled} />
        </div>
      </div>
      <div className="chat">
        <pre>{preview}</pre>
      </div>
      {publishing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void publish();
          }}
        >
          <label>
            Título da arte
            <input
              required
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <p className="hint">
            Todos os visitantes da galeria poderão ver a arte e seu apelido.
          </p>
          <button className="copy" disabled={!name.trim() || disabled}>
            Confirmar publicação
          </button>
        </form>
      )}
    </section>
  );
}
