import { useEffect, useState } from "react";
import { Copy, onError, useSite } from "../components/Shared";
import { isStaff, request } from "../services/api";
import { LoginPrompt } from "./Auth";
import type { Art } from "../types";
export function Gallery() {
  const { session, connected } = useSite();
  const [items, setItems] = useState<Art[]>([]);
  function load() {
    request<Art[]>("arts").then(setItems).catch(onError);
  }
  useEffect(() => {
    if (connected) load();
  }, [connected]);
  if (!connected) return <LoginPrompt />;
  return (
    <section className="wrap editor">
      <h1>
        Galeria da <span className="gold">comunidade</span>
      </h1>
      <p>
        <a className="context-link" href="/comunidade.html#ascii">
          Ver comentários e destaques
        </a>{" "}
        · As últimas artes enviadas pela galera.{" "}
        <a className="context-link" href="/geradores.html">
          Criar uma arte
        </a>
      </p>
      {!items.length && <p>Nenhuma arte publicada ainda.</p>}
      {items.map((a) => (
        <article className="glass" key={a.id}>
          <div className="part-h">
            <h2>{a.title}</h2>
            <Copy text={a.content} />
          </div>
          <p>Por {a.username}</p>
          <div className="chat">
            <pre>
              {a.content.split(" ").map((row, i) => (
                <div key={i}>{row}</div>
              ))}
            </pre>
          </div>
          <div className="mrow">
            {session.user ? (
              <button
                className="del"
                aria-pressed={a.liked}
                onClick={() =>
                  request("arts/" + a.id + "/like", a.liked ? "DELETE" : "PUT")
                    .then(load)
                    .catch(onError)
                }
              >
                {a.liked ? "♥ Curtido" : "♡ Curtir"} · {a.likes}
              </button>
            ) : (
              <span>{a.likes} curtidas</span>
            )}
            {(a.owner || isStaff(session)) && (
              <button
                className="del"
                onClick={() => {
                  if (confirm("Remover esta arte da galeria?"))
                    request("arts/" + a.id, "DELETE")
                      .then(load)
                      .catch(onError);
                }}
              >
                Remover
              </button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
