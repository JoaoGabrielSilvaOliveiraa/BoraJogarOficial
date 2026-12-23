import { useState, useEffect } from "react";
import { onError } from "../Shared";
import { request } from "../../services/api";
import type { Log } from "../../types";
import { when } from "./date";

export function Overview() {
  const [stats, setStats] = useState<Record<string, number>>();
  const [logs, setLogs] = useState<Log[]>([]);
  useEffect(() => {
    request<Record<string, number>>("admin/dashboard")
      .then(setStats)
      .catch(onError);
    request<Log[]>("admin/logs").then(setLogs).catch(onError);
  }, []);
  return (
    <>
      <div className="metrics">
        {Object.entries({
          users: "Contas",
          banned: "Banidas",
          templates: "Modelos",
          arts: "Artes",
          favorites: "Favoritos",
        }).map(([key, label]) => (
          <div className="glass" key={key}>
            <strong className="gold">{stats?.[key] ?? "…"}</strong>
            {label}
          </div>
        ))}
      </div>
      <a className="context-link" href="/galeria.html">
        Moderar a galeria →
      </a>
      <section className="glass activity">
        <h2>Atividade recente</h2>
        {logs.map((l) => (
          <article key={l.id}>
            <strong>
              {l.username} · {l.action}
            </strong>
            <p>
              {when(l.createdAt)} · {l.target}
            </p>
          </article>
        ))}
      </section>
    </>
  );
}
