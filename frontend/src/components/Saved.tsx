import { useState } from "react";
import { read, save, storageKeys } from "../services/storage.js";
import { wrapWords } from "../domain/text.js";
import { Preview } from "./Editor";
import { toast } from "../ui/feedback.js";
type Model = { n: string; t: string };
export function Saved({ width }: { width: number }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [models, setModels] = useState<Model[]>(() =>
    read(storageKeys.saved, []),
  );
  const draft = text.replace(/\s*\n\s*/gu, " ").trim();
  function store(models: Model[]) {
    if (!save(storageKeys.saved, models)) {
      toast("Não foi possível salvar neste navegador.");
      return false;
    }
    setModels(models);
    return true;
  }
  return (
    <>
      <section className="glass">
        <label>
          Nome
          <input
            type="text"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Cole a arte aqui
          <textarea
            rows={5}
            value={text}
            maxLength={5000}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button
          className="copy"
          disabled={!draft}
          onClick={() => {
            if (
              store([
                { n: name.trim() || "Modelo " + (models.length + 1), t: draft },
                ...models,
              ])
            ) {
              setName("");
              setText("");
              toast("Arte salva.");
            }
          }}
        >
          Salvar neste navegador
        </button>
        <p className="hint">
          As artes personalizadas ficam no dispositivo. Use a estrela nos
          modelos prontos pra sincronizar favoritos quando estiver logado.
        </p>
      </section>
      <div className="glass">
        <h3>Suas artes</h3>
        {draft && (
          <Preview
            title="Prévia"
            message={draft}
            width={width}
            preview={wrapWords(draft, width).join("\n")}
            share={false}
          />
        )}
        {!models.length && !draft && <p>As artes salvas vão aparecer aqui.</p>}
        {models.map((item, i) => (
          <section key={i}>
            <Preview
              title={item.n}
              message={item.t}
              width={width}
              preview={wrapWords(item.t, width).join("\n")}
              share={false}
            />
            <button
              className="del"
              onClick={() => {
                if (confirm("Apagar este modelo?"))
                  store(models.filter((_, index) => index !== i));
              }}
            >
              Apagar
            </button>
          </section>
        ))}
      </div>
    </>
  );
}
