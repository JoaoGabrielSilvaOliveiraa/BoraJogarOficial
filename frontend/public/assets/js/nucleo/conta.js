// Both the React pages and the standalone tools share one ASP.NET Identity session.
(() => {
  const tt = document.getElementById("tt");
  BJ.mostrarConta = (user) => {
    if (!tt) return;
    const a = document.createElement("a");
    a.className = "nav-conta" + (user ? " logado" : "");
    a.id = "nav-conta";
    a.href = user ? "/conta.html" : "/entrar.html";
    a.textContent = user ? user.nome.slice(0, 2).toUpperCase() : "Entrar";
    a.setAttribute(
      "aria-label",
      user ? "Minha conta — " + user.nome : "Entrar",
    );
    tt.before(a);
  };
  let csrf;
  const session = BJ.session
    ? Promise.resolve(BJ.session)
    : fetch("/api/session", {
        credentials: "same-origin",
        signal: AbortSignal.timeout(7000),
      }).then((r) => r.json());
  BJ.conta = session
    .then((d) => {
      csrf = d.token;
      BJ.online = !!csrf;
      const user = d.user
        ? {
            id: d.user.id,
            nome: d.user.username,
            avatar: null,
            papel:
              d.role === "Owner"
                ? "admin"
                : d.role === "Admin"
                  ? "mod"
                  : "membro",
          }
        : null;
      if (d.loginEnabled || user) BJ.mostrarConta(user);
      return user;
    })
    .catch(() => undefined);
  BJ.fetch = async (path, options = {}) => {
    if (!path.startsWith("/api/")) throw Error("Rota inválida");
    await BJ.conta;
    const headers = new Headers(options.headers);
    if (options.method && options.method !== "GET" && csrf)
      headers.set("X-CSRF-TOKEN", csrf);
    return fetch(path, {
      ...options,
      headers,
      credentials: "same-origin",
      redirect: "error",
    });
  };
})();
// The site owner's invitation also applies to the tools, mobile menu and club widget.
BJ.invite = BJ.conta.then(async () => {
  let code = "uwJ9pJM4Wn";
  if (!BJ.online || BJ.session) return code;
  try {
    const texts = await (await BJ.fetch("/api/texts")).json();
    const url = new URL(texts.invite);
    if (
      ["discord.com", "discord.gg"].includes(url.hostname) &&
      url.protocol === "https:"
    ) {
      code = url.pathname.split("/").pop();
      for (const link of document.querySelectorAll(
        'a[href^="https://discord.com/invite/"]',
      ))
        link.href = url.href;
    }
  } catch {}
  return code;
});
BJ.conta.then(async () => {
  const portraits = document.querySelectorAll("img[data-profile]");
  if (!BJ.online || !portraits.length) return;
  try {
    const founders = await (await BJ.fetch("/api/founders")).json();
    for (const img of portraits) {
      const profile = founders.find((f) => f.slug === img.dataset.profile);
      if (profile?.photo) img.src = profile.photo;
    }
  } catch {
    /* Default artwork remains visible. */
  }
});
