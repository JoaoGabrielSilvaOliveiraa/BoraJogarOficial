import { useState, useEffect } from "react";
import { Copy, onError, useSite } from "../Shared";
import { request } from "../../services/api";
import { toast } from "../../ui/feedback.js";
import { when } from "./date";

type UserRow = {
  id: string;
  username: string;
  email: string;
  role: string;
  banned: boolean;
  banReason?: string;
  createdAt: string;
  lastLogin?: string;
};
type Users = { items: UserRow[]; page: number; size: number; total: number };
type Recovery = { code: string; expiresAt: string; username: string };

export function People() {
  const { session } = useSite();
  const [page, setPage] = useState<Users>();
  const [recovery, setRecovery] = useState<Recovery>();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const owner = session.role === "Owner";
  async function search(pageNumber = 1, term = query) {
    setBusy(true);
    try {
      setPage(
        await request<Users>(
          "admin/users?page=" + pageNumber + "&q=" + encodeURIComponent(term),
        ),
      );
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void search();
  }, []);
  async function change(
    person: UserRow,
    action: "ban" | "role" | "recovery" | "revoke",
  ) {
    const { id, banned, role, username } = person;
    const reason =
      action === "ban" && !banned
        ? prompt(
            "Motivo do banimento de " + username + " (até 250 caracteres)",
          )?.trim()
        : null;
    if (action === "ban" && !banned && !reason) return;
    const prompts = {
      ban: banned ? "Remover o banimento?" : "Banir e encerrar as sessões?",
      role:
        role === "Admin"
          ? "Remover a permissão de administrador?"
          : "Dar acesso de administrador?",
      revoke: "Encerrar todas as sessões e invalidar os códigos?",
      recovery:
        "Você confirmou a identidade por um contato já conhecido? O e-mail não é verificado. Gere o código só se tiver certeza.",
    };
    if (!confirm(username + " · " + prompts[action])) return;
    setBusy(true);
    setRecovery(undefined);
    try {
      const path = "admin/users/" + id + "/" + action;
      if (action === "recovery") {
        const result = await request<Recovery>(path, "POST");
        setRecovery({ ...result, username });
      } else {
        if (action === "ban")
          await request(path, "PUT", { banned: !banned, reason });
        if (action === "role")
          await request(path, "PUT", {
            role: role === "User" ? "Admin" : "User",
          });
        if (action === "revoke") await request(path, "POST");
        toast("Conta atualizada.");
        await search(page?.page);
      }
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form
        className="glass"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label>
          Buscar por apelido ou e-mail
          <input
            type="text"
            maxLength={254}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button className="copy" disabled={busy}>
          Buscar
        </button>
      </form>
      {page && (
        <>
          <div className="auth-row">
            <span>
              {page.total} contas · página {page.page}
            </span>
            <div className="btns">
              <button
                className="del"
                disabled={busy || page.page <= 1}
                onClick={() => search(page.page - 1)}
              >
                Anterior
              </button>
              <button
                className="del"
                disabled={busy || page.page * page.size >= page.total}
                onClick={() => search(page.page + 1)}
              >
                Próxima
              </button>
            </div>
          </div>
          {page.items.map((u) => {
            const allowed =
              u.id !== session.user?.id &&
              (u.role === "User" || (owner && u.role === "Admin"));
            return (
              <article className="glass" key={u.id}>
                <div className="auth-row">
                  <h2>{u.username}</h2>
                  <strong className="gold">
                    {u.role}
                    {u.banned ? " · Banido" : ""}
                  </strong>
                </div>
                <p>{u.email} · sem verificação</p>
                <p className="hint">
                  Cadastro em {when(u.createdAt)} · Último login{" "}
                  {u.lastLogin ? when(u.lastLogin) : "indisponível"}
                </p>
                <code>{u.id}</code>
                {u.banned && <p>Motivo do banimento · {u.banReason}</p>}
                {allowed && (
                  <div className="actions">
                    {owner && !u.banned && (
                      <button
                        className="del"
                        disabled={busy}
                        onClick={() => change(u, "role")}
                      >
                        {u.role === "User" ? "Tornar admin" : "Remover admin"}
                      </button>
                    )}
                    {!u.banned && (
                      <>
                        <button
                          className="del"
                          disabled={busy}
                          onClick={() => change(u, "recovery")}
                        >
                          Gerar código
                        </button>
                        <button
                          className="del"
                          disabled={busy}
                          onClick={() => change(u, "revoke")}
                        >
                          Encerrar sessões
                        </button>
                      </>
                    )}
                    <button
                      className="del"
                      disabled={busy}
                      onClick={() => change(u, "ban")}
                    >
                      {u.banned ? "Desbanir" : "Banir"}
                    </button>
                  </div>
                )}
                {recovery?.username === u.username && (
                  <div className="recovery" role="status">
                    <h3>Código de {u.username}</h3>
                    <p>
                      Envie só em particular. Ele aparece uma vez e expira em{" "}
                      {when(recovery.expiresAt)}.
                    </p>
                    <code>{recovery.code}</code>
                    <div className="actions">
                      <Copy text={recovery.code} />
                      <button
                        className="del"
                        onClick={() => setRecovery(undefined)}
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </>
      )}
    </>
  );
}
