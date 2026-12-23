import { useState } from "react";
import { Copy, onError, useSite } from "../components/Shared";
import { isStaff, request } from "../services/api";
import { toast } from "../ui/feedback.js";
import { LoginPrompt } from "./Auth";
export function AccountPage() {
  const { session } = useSite();
  const [bio, setBio] = useState(session.user?.bio || "");
  const [riotId, setRiot] = useState(session.user?.riotId || "");
  if (!session.user) return <LoginPrompt />;
  return (
    <section className="wrap editor">
      <div className="tool-head">
        <h1>{session.user.username}</h1>
        <button
          className="del"
          onClick={() =>
            request("auth/logout", "POST")
              .then(() => location.assign("/"))
              .catch(onError)
          }
        >
          Sair
        </button>
      </div>
      <div className="actions">
        <a
          className="context-link"
          href={"/comunidade.html#u/" + session.user.id}
        >
          Perfil público e selos
        </a>
        <a className="context-link" href="/conquistas.html">
          Conquistas
        </a>
        <a className="context-link" href="/comunidade.html#conta">
          Baixar dados ou excluir conta
        </a>
      </div>
      <form
        className="glass"
        onSubmit={(e) => {
          e.preventDefault();
          request("me", "PUT", { bio, riotId })
            .then(() => toast("Perfil salvo."))
            .catch(onError);
        }}
      >
        <p>
          {session.user.email} · {session.role}
        </p>
        <details>
          <summary>Identificador da conta</summary>
          <code>{session.user.id}</code>
          <Copy text={session.user.id} />
        </details>
        <label>
          Riot ID
          <input
            type="text"
            value={riotId}
            maxLength={40}
            onChange={(e) => setRiot(e.target.value)}
          />
        </label>
        <label>
          Sobre mim
          <textarea
            value={bio}
            maxLength={300}
            onChange={(e) => setBio(e.target.value)}
          />
        </label>
        <button className="btn primary">Salvar perfil</button>
      </form>
      <div className="actions">
        <a className="btn ghost" href="/geradores.html">
          Ver geradores
        </a>
        <a className="btn ghost" href="/galeria.html">
          Galeria
        </a>
        {isStaff(session) && (
          <a className="btn primary" href="/painel.html">
            Painel
          </a>
        )}
      </div>
    </section>
  );
}
