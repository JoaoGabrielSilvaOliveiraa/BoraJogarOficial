import { useState, useEffect } from "react";
import { onError } from "../Shared";
import { request } from "../../services/api";
import { toast } from "../../ui/feedback.js";
import type { Template } from "../../types";

export function TemplateAdmin() {
  const [models, setModels] = useState<Template[]>([]);
  const [selected, setSelected] = useState<Template>();

  function load() {
    request<Template[]>("admin/templates")
      .then((list) => {
        setModels(list);
        setSelected(
          (current) => list.find((x) => x.id === current?.id) ?? list[0],
        );
      })
      .catch(onError);
  }
  useEffect(load, []);
  if (!selected) return null;
  return (
    <>
      <form
        className="glass"
        onSubmit={(e) => {
          e.preventDefault();
          request("admin/templates/" + selected.id, "PUT", selected)
            .then(() => {
              toast("Modelo atualizado.");
              load();
            })
            .catch(onError);
        }}
      >
        <h2>Modelos de chat</h2>
        <label>
          Modelo
          <select
            value={selected.id}
            onChange={(e) =>
              setSelected(models.find((m) => m.id === e.target.value))
            }
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.hidden ? " (oculto)" : ""}
              </option>
            ))}
          </select>
        </label>
        {(["name", "category", "top", "middle", "bottom"] as const).map(
          (key, i) => (
            <label key={key}>
              {
                [
                  "Nome",
                  "Categoria",
                  "Texto de cima",
                  "Texto central",
                  "Texto de baixo",
                ][i]
              }
              <textarea
                rows={2}
                required={key === "name" || key === "category"}
                maxLength={[60, 40, 120, 40, 120][i]}
                value={selected[key] || ""}
                onChange={(e) =>
                  setSelected({ ...selected, [key]: e.target.value })
                }
              />
            </label>
          ),
        )}
        <label className="chk">
          <input
            type="checkbox"
            checked={!!selected.hidden}
            onChange={(e) =>
              setSelected({ ...selected, hidden: e.target.checked })
            }
          />
          Ocultar do catálogo
        </label>
        <div className="actions">
          <button className="copy">Salvar modelo</button>
          <button
            type="button"
            className="del"
            onClick={async () => {
              const name = prompt(
                "Nome da cópia. Ela começa oculta até você publicar.",
              );
              if (!name?.trim()) return;
              try {
                const { id } = await request<{ id: string }>(
                  "admin/templates",
                  "POST",
                  { name, source: selected.id },
                );
                const next = await request<Template[]>("admin/templates");
                setModels(next);
                setSelected(next.find((x) => x.id === id));
                toast(
                  "Cópia criada. Edite os textos e desmarque a opção de ocultar para publicar.",
                );
              } catch (e) {
                onError(e);
              }
            }}
          >
            Duplicar modelo
          </button>
        </div>
      </form>
    </>
  );
}
