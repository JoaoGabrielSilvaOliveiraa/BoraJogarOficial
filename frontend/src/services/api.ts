import type { Session } from "../types";
export const staticSite = import.meta.env.MODE === "static-site";
export const guest: Session = {
  user: null,
  role: null,
  token: "",
  loginEnabled: false,
};
let csrf = "";
export async function request<T = void>(
  path: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  const response = await fetch("/api/" + path, {
    method,
    signal: AbortSignal.timeout(method === "GET" ? 8000 : 30000),
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(method !== "GET" ? { "X-CSRF-TOKEN": csrf } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    if (problem?.message) throw Error(problem.message);
    if (response.status === 429)
      throw Error("Muitas tentativas. Aguarde um minuto.");
    if (response.status === 401)
      throw Error("Entre na sua conta para continuar.");
    if (response.status === 403)
      throw Error("Sua conta não tem permissão para fazer isso.");
    if (response.status === 400)
      throw Error("Confira os dados e atualize a página se a sessão mudou.");
    throw Error("O servidor não respondeu como esperado. Tente de novo.");
  }
  const body = await response.text();
  return body ? JSON.parse(body) : (undefined as T);
}
export async function getSession() {
  const session = await request<Session>("session");
  csrf = session.token;
  return session;
}
export function isStaff(session: Session) {
  return session.role === "Admin" || session.role === "Owner";
}
