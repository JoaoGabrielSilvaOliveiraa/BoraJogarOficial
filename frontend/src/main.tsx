import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { SiteContext, Icon, DiscordLink, useSite } from "./components/Shared";
import {
  getSession,
  guest,
  request,
  staticSite,
  isStaff,
} from "./services/api";
import { localProfiles } from "./services/profiles";
import { templates } from "./data/templates.js";
import {
  Home,
  Group,
  Founders,
  Profile,
  Games,
  DiscordPage,
} from "./pages/Group";
import { AuthPage, Terms, Privacy } from "./pages/Auth";
import { Admin } from "./pages/Admin";
import defaults from "../../content/texts.json";

import { AccountPage } from "./pages/Account";
import { Gallery } from "./pages/Gallery";
import { Valorant } from "./pages/Valorant";
import { League } from "./pages/League";
import type { Founder, Template } from "./types";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/generator.css";
import "./styles/community.css";
import "./styles/effects.css";
import "./styles/account.css";
import "./styles/secrets.css";
import "./styles/expansion.css";
import { Achievements } from "./pages/Achievements";
import { setupSecrets } from "./effects/secrets.js";

try {
  if (localStorage.getItem("bj-theme") === "light")
    document.documentElement.dataset.bj = "light";
} catch {}

const route =
  location.pathname
    .split("/")
    .pop()
    ?.replace(/\.html$/, "") || "index";
document.body.dataset.page = route;
const legacy = new Map([
  ["#gerador", "valorant.html"],
  ["#lol", "lol.html"],
  ["#recursos", "valorant.html#recursos"],
  ["#como", "valorant.html#como"],
  ["#sobre", "grupo.html"],
  ["#discord", "discord.html"],
]);
if (route === "index" && legacy.has(location.hash))
  location.replace("/" + legacy.get(location.hash));

function Header() {
  const { session, founders } = useSite();
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(
    document.documentElement.dataset.bj === "light",
  );
  const nav = [
    ["index", "Início"],
    ["grupo", "Nossa história"],
    ["fundadores", "Fundadores"],
    ["geradores", "Geradores"],
    ["ferramentas", "Ferramentas"],
    ["comunidade", "Comunidade"],
    ["discord", "Discord"],
  ];
  const active = founders.some((f) => f.slug === route)
    ? "fundadores"
    : ["lol", "valorant", "galeria"].includes(route)
      ? "geradores"
      : route;
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const loggedIn = session.user || session.loginEnabled;
  return (
    <header id="site-header">
      <nav
        className="wrap navbar"
        aria-label="Principal"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <a className="brand" href="/">
          <img src="/assets/brand/icon.webp" width="45" height="50" alt="" />
          <span className="full-brand">
            Beyond <span className="gold">the Game</span>
          </span>
          <span className="short-brand">BTG</span>
        </a>
        <div id="menu" className={open ? "open" : ""}>
          {nav.map(([id, name]) => (
            <a
              href={id === "index" ? "/" : "/" + id + ".html"}
              key={id}
              aria-current={id === active ? "page" : undefined}
            >
              {name}
            </a>
          ))}
        </div>
        <button
          className="theme-switch"
          aria-label={light ? "Usar tema escuro" : "Usar tema claro"}
          onClick={() => {
            const next = light ? "dark" : "light";
            document.documentElement.dataset.bj = next;
            setLight(!light);
            try {
              localStorage.setItem("bj-theme", next);
            } catch {}
          }}
        >
          {light ? "☾" : "☼"}
        </button>
        {loggedIn ? (
          <a
            className="btn primary"
            href={session.user ? "/conta.html" : "/entrar.html"}
          >
            <Icon name="group" />
            {session.user ? "Minha conta" : "Entrar"}
          </a>
        ) : (
          <DiscordLink />
        )}
        <button
          id="menu-toggle"
          aria-controls="menu"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          <Icon name="menu" />
        </button>
      </nav>
    </header>
  );
}

function Footer() {
  const { session } = useSite();
  return (
    <footer>
      <div className="wrap footer">
        <div>
          Beyond the Game{" "}
          <button id="egg-star" aria-label="Segredo">
            ✦
          </button>{" "}
          Bora Jogar
        </div>
        {(staticSite || isStaff(session)) && (
          <a href="/painel.html">
            {staticSite ? "Personalizar perfis" : "Painel"}
          </a>
        )}
        <a href="/conquistas.html">Conquistas</a>
        <a href="/equipe.html">Equipe</a>
        <a href="/termos.html">Termos</a>
        <a href="/privacidade.html">Privacidade</a>
        <span>Projeto de fãs, sem vínculo com a Riot Games.</span>
      </div>
      <canvas id="fx" aria-hidden="true" />
      <div id="ann" aria-hidden="true" />
      <div id="toast" role="status" />
      <canvas id="sky" aria-hidden="true" />
    </footer>
  );
}

function Content() {
  const { founders } = useSite();
  const founder = founders.find((item) => item.slug === route);
  if (founder) return <Profile person={founder} />;
  const pages: Record<string, React.ComponentType> = {
    index: Home,
    conquistas: Achievements,
    grupo: Group,
    fundadores: Founders,
    discord: DiscordPage,
    geradores: Games,
    lol: League,
    valorant: Valorant,
    conta: AccountPage,
    entrar: AuthPage,
    cadastro: AuthPage,
    recuperar: AuthPage,
    termos: Terms,
    privacidade: Privacy,
    painel: Admin,
    galeria: Gallery,
  };
  const Page = pages[route] ?? Home;
  return <Page />;
}
function Site() {
  const { session } = useSite();
  useEffect(() => {
    import("./effects/sky.js");
    void setupSecrets(session);
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <>
      <Header />
      <main>
        <Content />
      </main>
      <Footer />
    </>
  );
}

async function start() {
  let state: React.ContextType<typeof SiteContext> = {
    catalog: templates,
    texts: defaults,
    session: guest,
    connected: false,
    founders: localProfiles(),
  };
  if (!staticSite) {
    try {
      const [session, founders, catalog, texts] = await Promise.all([
        getSession(),
        request<Founder[]>("founders"),
        request<Template[]>("templates"),
        request<Record<string, string>>("texts"),
      ]);
      state = { session, founders, catalog, texts, connected: true };
    } catch {
      state.session = { ...guest, loginEnabled: true };
    }
  }
  createRoot(document.getElementById("root")!).render(
    <SiteContext.Provider value={state}>
      <Site />
    </SiteContext.Provider>,
  );
}
void start();
