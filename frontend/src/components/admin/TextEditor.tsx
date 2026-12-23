import { useState } from "react";
import { onError, useSite } from "../Shared";
import { request } from "../../services/api";
import { toast } from "../../ui/feedback.js";

const labels: Record<string, string> = {
  home: "Início",
  intro: "Nossa história · introdução",
  match: "A primeira partida",
  trio: "O trio",
  server: "O servidor",
  channels: "Os canais",
  friends: "Amigos",
  today: "Hoje",
  call: "A call",
  founders: "Fundadores",
  join: "Chamada para o Discord",
  discord: "Página do Discord",
  games: "Geradores",
  invite: "Link de convite do Discord",
};
export function TextEditor({ settings = false }: { settings?: boolean }) {
  const { texts } = useSite();
  const [key, setKey] = useState(settings ? "invite" : "home");
  const [values, setValues] = useState(texts);
  return (
    <form
      className="glass"
      onSubmit={(e) => {
        e.preventDefault();
        request("admin/texts/" + key, "PUT", { value: values[key] })
          .then(() =>
            toast("Publicado. A mudança aparecerá na próxima visita."),
          )
          .catch(onError);
      }}
    >
      <h2>{settings ? "Convite do servidor" : "Textos do site"}</h2>
      {!settings && (
        <label>
          Trecho
          <select value={key} onChange={(e) => setKey(e.target.value)}>
            {Object.keys(labels)
              .filter((k) => k !== "invite")
              .map((k) => (
                <option value={k} key={k}>
                  {labels[k]}
                </option>
              ))}
          </select>
        </label>
      )}
      <label>
        {labels[key]}
        <textarea
          rows={settings ? 2 : 7}
          maxLength={1500}
          required
          value={values[key]}
          onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        />
      </label>
      <button className="copy">Publicar alterações</button>
    </form>
  );
}
