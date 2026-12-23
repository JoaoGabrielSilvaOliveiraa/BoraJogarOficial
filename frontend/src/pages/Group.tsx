import { useState } from "react";
import {
  useSite,
  SectionTitle,
  Kicker,
  Icon,
  Copy,
  DiscordLink,
} from "../components/Shared";

import type { Founder } from "../types";

function PageText({ name }: { name: string }) {
  return <>{useSite().texts[name]}</>;
}

export function Portrait({ person }: { person: Founder }) {
  // Replace the JPG files under public/fundadores without changing their names.
  const [failed, setFailed] = useState(false);
  return (
    <img
      className="portrait"
      src={
        !failed && person.photo
          ? person.photo
          : "/fundadores/" + person.slug + ".jpg"
      }
      onError={() => setFailed(true)}
      alt={person.name + " · " + person.nick}
      width="724"
      height="724"
    />
  );
}

export function FounderCards({ omit }: { omit?: string }) {
  const { founders } = useSite();
  return (
    <div className={"portraits" + (omit ? " pair" : "")}>
      {founders
        .filter((p) => p.slug !== omit)
        .map((person) => (
          <a
            href={"/" + person.slug + ".html"}
            key={person.slug}
            className={"person " + person.slug}
          >
            <Portrait person={person} />
            <div className="person-name">
              <h3>{person.nick}</h3>
              <span>{person.name}</span>
            </div>
          </a>
        ))}
    </div>
  );
}

function Dragon() {
  return (
    <button
      id="dragon"
      className="dragon"
      aria-label="Acordar o dragão do Bora Jogar"
    >
      <span className="orbit" />
      <span className="orbit inner" />
      <span id="embers">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 23) % 80) + 10 + "%",
              animationDuration: 5 + (i % 6) + "s",
              animationDelay: -i * 0.53 + "s",
            }}
          />
        ))}
      </span>
      <img
        src="/assets/brand/dragon.webp"
        alt="Dragão dourado do Bora Jogar"
        width="560"
        height="476"
        fetchPriority="high"
      />
    </button>
  );
}

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap intro">
          <div className="welcome">
            <Kicker>Bora Jogar</Kicker>
            <h1 aria-label="Beyond the Game">
              Beyond
              <br />
              <span className="gold">the Game</span>
            </h1>
            <p>
              <PageText name="home" />
            </p>
            <div className="actions">
              <a className="btn primary" href="/grupo.html">
                <Icon name="group" />
                Nossa história
              </a>
              <a className="btn ghost" href="/geradores.html">
                <Icon name="gamepad" />
                Geradores de chat
              </a>
            </div>
          </div>
          <Dragon />
        </div>
      </section>
      <nav className="wrap realm-links" aria-label="Explore o Reino">
        <a href="/comunidade.html#clipes">
          <b>Clipes</b>
          <span>Assista, curta e comente</span>
        </a>
        <a href="/ferramentas.html">
          <b>Ferramentas</b>
          <span>Miras, sensibilidade e testes</span>
        </a>
        <a href="/conquistas.html">
          <b>Conquistas</b>
          <span>Descubra os 26 segredos</span>
        </a>
        <a href="/reino.html">
          <b>O Reino</b>
          <span>Jogos, eventos e calls</span>
        </a>
      </nav>
      <section className="wrap introduction" id="donos">
        <SectionTitle>
          Conheça os <span className="gold">fundadores</span>
        </SectionTitle>
        <FounderCards />
      </section>
      <section className="wrap games" id="geradores">
        <SectionTitle>
          Geradores de <span className="gold">chat</span>
        </SectionTitle>
        <GameCards />
      </section>
      <Join />
    </>
  );
}

export function Group() {
  return (
    <>
      <article className="wrap story">
        <div className="story-title">
          <div>
            <Kicker>Nossa história</Kicker>
            <h1>
              Uma partida de <span className="gold">Disputa da Spike</span>
            </h1>
            <p>
              <PageText name="intro" />
            </p>
          </div>
          <img
            src="/assets/brand/crest.webp"
            alt="Brasão do Bora Jogar"
            width="180"
            height="200"
          />
        </div>
        <div className="chapters">
          <section>
            <h2>“Bora jogar mais uma?”</h2>
            <p>
              <PageText name="match" />
            </p>
            <p>
              <PageText name="trio" />
            </p>
          </section>
          <section>
            <h2>Um Discord só nosso</h2>
            <p>
              <PageText name="server" />
            </p>
            <p>
              <PageText name="channels" />
            </p>
          </section>
          <section>
            <h2>O pessoal chegou e ficou</h2>
            <p>
              <PageText name="friends" />
            </p>
            <p>
              <PageText name="today" />
            </p>
            <p>
              <PageText name="call" />
            </p>
          </section>
        </div>
      </article>
      <div className="wrap">
        <SectionTitle>
          Quem começou <span className="gold">tudo</span>
        </SectionTitle>
        <FounderCards />
      </div>
      <Join />
    </>
  );
}

export function Founders() {
  return (
    <>
      <section className="wrap page-start">
        <Kicker>Beyond the Game</Kicker>
        <h1>
          Os <span className="gold">fundadores</span>
        </h1>
        <p>
          <PageText name="founders" />
        </p>
        <FounderCards />
      </section>
      <Join />
    </>
  );
}

export function Profile({ person }: { person: Founder }) {
  return (
    <div className="wrap profile-page">
      <a className="context-link" href="/fundadores.html">
        Todos os fundadores
      </a>
      <article className="profile-story">
        <Portrait person={person} />
        <div>
          <Kicker>{person.slug === "jeen" ? "Fundadora" : "Fundador"}</Kicker>
          <h1 className="gold">{person.nick}</h1>
          <h2>{person.name}</h2>
          {person.bio
            .split("\n")
            .filter(Boolean)
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          <a className="btn ghost" href="/grupo.html">
            História do grupo
          </a>
        </div>
      </article>
      <SectionTitle>
        Mais <span className="gold">fundadores</span>
      </SectionTitle>
      <FounderCards omit={person.slug} />
    </div>
  );
}
export function Join() {
  return (
    <section className="join wrap">
      <svg className="icon" aria-hidden="true">
        <use href="/assets/icons.svg#discord" />
      </svg>
      <h2>
        Bora pra <span className="gold">call?</span>
      </h2>
      <p>
        <PageText name="join" />
      </p>
      <DiscordLink />
    </section>
  );
}
export function DiscordPage() {
  const {
    texts: { invite: discordInvite },
  } = useSite();
  return (
    <section className="wrap story discord-page">
      <div className="story-title">
        <div>
          <Kicker>Discord do Bora Jogar</Kicker>
          <h1>
            Tem lugar na <span className="gold">call.</span>
          </h1>
          <p>
            <PageText name="discord" />
          </p>
          <div className="actions">
            <DiscordLink />
            <Copy text={discordInvite} label="Copiar convite" />
            <a className="context-link" href="/reino.html">
              Ver o Reino e as calls
            </a>
            <a className="context-link" href="/equipe.html">
              Falar com a equipe
            </a>
          </div>
        </div>
        <img
          src="/assets/brand/crest.webp"
          width="180"
          height="200"
          alt="Bora Jogar"
        />
      </div>
      <GameCards />
    </section>
  );
}

export function GameCards() {
  return (
    <div className="games-grid">
      {[
        {
          slug: "valorant",
          name: "Valorant",
          picture: "jett",
          icon: "valorant",
          text: "Artes ASCII, letras e imagens.",
        },
        {
          slug: "lol",
          name: "League of Legends",
          picture: "ahri",
          icon: "leagueoflegends",
          text: "Artes ASCII, emotes e frases.",
        },
      ].map((game) => (
        <a
          className={"game " + (game.slug === "lol" ? "league" : "valorant")}
          key={game.slug}
          href={"/" + game.slug + ".html"}
        >
          <img src={"/assets/games/" + game.picture + ".webp"} alt="" />
          <svg className="game-logo" aria-hidden="true">
            <use href={"/assets/icons.svg#" + game.icon} />
          </svg>
          <h3>{game.name}</h3>
          <p>{game.text}</p>
          <span className="game-action">
            <Icon name="wand" />
            Abrir gerador
          </span>
        </a>
      ))}
    </div>
  );
}
export function Games() {
  const { connected } = useSite();
  return (
    <section className="wrap page-start">
      <Kicker>Valorant e LoL</Kicker>
      <h1>
        Geradores de <span className="gold">chat</span>
      </h1>
      <p>
        <PageText name="games" />
      </p>
      <GameCards />
      <div className="actions">
        <a className="btn primary" href="/arcade.html">
          Gerador ASCII do Rion
        </a>
        <a className="btn ghost" href="/comunidade.html#ascii">
          Artes e comentários
        </a>
      </div>
      {connected && (
        <a className="btn ghost gallery-link" href="/galeria.html">
          Galeria da comunidade
        </a>
      )}
    </section>
  );
}
