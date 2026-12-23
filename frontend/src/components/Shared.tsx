import { useState, createContext, useContext } from "react";
import { copyText } from "../services/clipboard.js";
import defaults from "../../../content/texts.json";
import { guest } from "../services/api";
import { toast } from "../ui/feedback.js";
import type { Founder, Session, Template } from "../types";

type State = {
  texts: Record<string, string>;
  founders: Founder[];
  session: Session;
  catalog: Template[];
  connected: boolean;
};
export const SiteContext = createContext<State>({
  texts: defaults,
  founders: [],
  session: guest,
  catalog: [],
  connected: false,
});
export const useSite = () => useContext(SiteContext);
export function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" aria-hidden="true">
      <use href={"/assets/icons.svg#" + name} />
    </svg>
  );
}
export function DiscordLink() {
  return (
    <a
      className="btn primary"
      href={useSite().texts.invite}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon name="discord" />
      Entrar no Discord
    </a>
  );
}
export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="kicker">
      <span className="line" />
      {children}
      <span className="line" />
    </div>
  );
}
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="ornament">
      <span className="line" />
      <span>{children}</span>
      <span className="line" />
    </h2>
  );
}
export function Copy({
  text,
  label = "Copiar",
  disabled = false,
}: {
  text: string;
  label?: string;
  disabled?: boolean;
}) {
  const [done, setDone] = useState(false);
  async function copy() {
    if (await copyText(text)) {
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } else window.prompt("Selecione o texto e copie manualmente.", text);
  }
  return (
    <button
      type="button"
      disabled={disabled || !text}
      onClick={copy}
      className={done ? "copy ok" : "copy"}
    >
      {done ? "Copiado!" : label}
    </button>
  );
}
export function onError(error: unknown) {
  toast(
    error instanceof Error
      ? error.message
      : "Não foi possível concluir a operação.",
  );
}
export function Tabs({
  value,
  items,
  change,
  label,
}: {
  value: string;
  items: [string, string][];
  change: (value: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="chips">
      {items.map(([id, text]) => (
        <button key={id} aria-pressed={value === id} onClick={() => change(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}
