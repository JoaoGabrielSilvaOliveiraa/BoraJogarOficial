import { useState, type FormEvent } from "react";
import { Kicker, useSite } from "../components/Shared";
import { request, staticSite } from "../services/api";

export function LoginPrompt() {
  const { session, connected } = useSite();
  return (
    <section className="wrap editor">
      <h1>{session.user ? "Acesso restrito" : "Minha conta"}</h1>
      <p>
        {session.user
          ? "Esta área é reservada à administração."
          : connected
            ? "Entre pra publicar artes e sincronizar seus favoritos."
            : staticSite
              ? "Esta prévia mostra as páginas públicas. As contas e a galeria usam a API da versão completa."
              : "A conexão com o servidor caiu. Tente de novo em instantes. Os geradores continuam disponíveis."}
      </p>
      <div className="actions">
        {connected && !session.user && (
          <a className="btn primary" href="/entrar.html">
            Entrar
          </a>
        )}
        <a className="btn ghost" href="/geradores.html">
          Ver geradores
        </a>
      </div>
    </section>
  );
}

export function AuthPage() {
  const { connected, session, texts } = useSite();
  const create = location.pathname.includes("cadastro");
  const reset = location.pathname.includes("recuperar");
  const login = !create && !reset;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!connected) return <LoginPrompt />;
  if (session.user && !reset)
    return (
      <section className="wrap editor">
        <h1>Oi, {session.user.username}!</h1>
        <div className="actions">
          <a className="btn primary" href="/conta.html">
            Minha conta
          </a>
        </div>
      </section>
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const values = Object.fromEntries(fields);
    if (!login && values.password !== values.confirmPassword) {
      setError("As senhas não conferem.");
      return;
    }
    if (
      !login &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(String(values.password))
    ) {
      setError("Inclua letra maiúscula, minúscula e número na senha.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await request(
        "auth/" + (create ? "register" : reset ? "reset" : "login"),
        "POST",
        {
          ...values,
          remember: fields.has("remember"),
          acceptTerms: fields.has("acceptTerms"),
        },
      );
      const back = new URLSearchParams(location.search).get("volta");
      location.assign(
        reset
          ? "/entrar.html?alterada"
          : back === "comunidade"
            ? "/comunidade.html"
            : back === "reflexo"
              ? "/ferramentas.html#reflexo"
              : "/conta.html",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tente novamente.");
      setBusy(false);
    }
  }
  return (
    <section className="wrap access">
      <div className="access-art">
        <img alt="" width="380" height="323" src="/assets/brand/dragon.webp" />
        <Kicker>Bora Jogar</Kicker>
        <h2>
          Beyond <span className="gold">the Game</span>
        </h2>
        <p>
          Seus favoritos em qualquer PC e um lugar pra compartilhar suas artes
          com a galera.
        </p>
        <a className="context-link" href="/geradores.html">
          Usar sem conta →
        </a>
      </div>
      <form className="glass" onSubmit={submit}>
        <h1>{create ? "Criar conta" : reset ? "Recuperar senha" : "Entrar"}</h1>
        {login && location.search.includes("alterada") && (
          <p role="status">Senha atualizada. Agora é só entrar.</p>
        )}
        {create && (
          <>
            <label>
              Apelido
              <input
                name="username"
                required
                type="text"
                pattern="[a-zA-Z0-9_\-]{3,24}"
                minLength={3}
                maxLength={24}
                autoComplete="username"
                placeholder="Seu nick"
              />
            </label>
            <p className="hint">
              De 3 a 24 letras sem acento, números, hífen ou _.
            </p>
            <label>
              E-mail
              <input
                name="email"
                required
                type="email"
                maxLength={254}
                autoComplete="email"
                placeholder="voce@exemplo.com"
              />
            </label>
          </>
        )}
        {login && (
          <label>
            Apelido ou e-mail
            <input
              name="login"
              required
              type="text"
              maxLength={254}
              autoComplete="username"
              placeholder="Seu nick ou e-mail"
            />
          </label>
        )}
        {reset && (
          <>
            <p>
              Fale em particular com um administrador no{" "}
              <a
                className="context-link"
                href={texts.invite}
                target="_blank"
                rel="noreferrer"
              >
                Discord do grupo
              </a>
              . Depois de confirmar sua identidade, ele vai te passar um código
              que vale por 15 minutos. Nunca envie sua senha.
            </p>
            <label>
              Código de uso único
              <input
                name="code"
                type="text"
                required
                maxLength={100}
                autoComplete="one-time-code"
                spellCheck={false}
              />
            </label>
          </>
        )}
        <label>
          {reset ? "Nova senha" : "Senha"}
          <input
            name="password"
            autoComplete={login ? "current-password" : "new-password"}
            type="password"
            required
            minLength={login ? 1 : 10}
            maxLength={128}
          />
        </label>
        {!login && (
          <>
            <p className="hint">
              Use ao menos 10 caracteres, com letra maiúscula, minúscula e
              número.
            </p>
            <label>
              Confirmar senha
              <input
                name="confirmPassword"
                autoComplete="new-password"
                type="password"
                required
                minLength={10}
                maxLength={128}
              />
            </label>
          </>
        )}
        {create && (
          <label className="chk">
            <input name="acceptTerms" type="checkbox" required />
            <span>
              Li e aceito os{" "}
              <a
                className="context-link"
                href="/termos.html"
                target="_blank"
                rel="noreferrer"
              >
                termos de uso
              </a>{" "}
              e a{" "}
              <a
                className="context-link"
                href="/privacidade.html"
                target="_blank"
                rel="noreferrer"
              >
                política de privacidade
              </a>
              .
            </span>
          </label>
        )}
        {login && (
          <div className="auth-row">
            <label className="chk">
              <input type="checkbox" name="remember" /> Lembrar de mim
            </label>
            <a className="context-link" href="/recuperar.html">
              Esqueci a senha
            </a>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>
          {busy
            ? "Aguarde…"
            : create
              ? "Criar conta"
              : reset
                ? "Salvar nova senha"
                : "Entrar"}
        </button>
        <p className="switch">
          {login ? (
            <>
              Novo por aqui?{" "}
              <a className="context-link" href="/cadastro.html">
                Criar conta
              </a>
            </>
          ) : (
            <a className="context-link" href="/entrar.html">
              Voltar ao login
            </a>
          )}
        </p>
      </form>
    </section>
  );
}

export function Terms() {
  const { texts } = useSite();
  return (
    <article className="wrap editor legal">
      <Kicker>Bora Jogar · versão 2.0</Kicker>
      <h1>Termos de uso</h1>
      <p>
        Os geradores são abertos. A conta é opcional e permite salvar favoritos,
        publicar na galeria e curtir artes. Guarde sua senha e use um apelido
        que possa aparecer em público.
      </p>
      <h2>Na hora de jogar</h2>
      <p>
        Brinque com a partida e respeite as pessoas. Ameaças, preconceito,
        assédio, spam e divulgação de dados pessoais podem levar à remoção de
        publicações e ao bloqueio da conta. As regras de cada jogo continuam
        valendo.
      </p>
      <h2>Na galeria</h2>
      <p>
        Publique só o que você tem direito de compartilhar. Você mantém a
        autoria e permite que a comunidade veja e copie sua arte. Dá pra remover
        suas publicações. Cópias feitas por outras pessoas podem continuar
        existindo.
      </p>
      <h2>Clipes, comentários e rankings</h2>
      <p>
        Publique só conteúdo que você tem autorização para compartilhar. Não
        exponha dados pessoais. Assédio, spam, conteúdo adulto e manipulação de
        resultados podem levar à remoção ou ao bloqueio da conta. O botão
        Denunciar abre uma revisão. Com três denúncias diferentes a publicação
        fica oculta até a equipe decidir.
      </p>
      <h2>Suporte</h2>
      <p>
        Pra denunciar uma arte ou pedir revisão de uma decisão, procure a
        moderação em particular no{" "}
        <a className="context-link" href={texts.invite}>
          Discord
        </a>
        . Confira também como usamos seus dados na{" "}
        <a className="context-link" href="/privacidade.html">
          política de privacidade
        </a>
        .
      </p>
    </article>
  );
}

export function Privacy() {
  const { texts } = useSite();
  return (
    <article className="wrap editor legal">
      <Kicker>Bora Jogar · versão 2.0</Kicker>
      <h1>Privacidade</h1>
      <p>
        Ao criar uma conta, você informa apelido, e-mail e senha. Guardamos o
        e-mail sem verificação e um hash da senha. Registramos o aceite, o
        último acesso, as permissões e ações de moderação pra administrar a
        comunidade.
      </p>
      <h2>Quem vê o quê</h2>
      <p>
        O apelido, as artes publicadas e o total de curtidas ficam visíveis na
        galeria. O e-mail fica disponível pra você e pra equipe administrativa.
        A bio e o Riot ID são opcionais. Favoritos e curtidas ficam vinculados à
        sua conta.
      </p>
      <p>
        Seu perfil público reúne apelido, data de entrada, publicações,
        estatísticas, selos e recordes. Comentários e clipes são públicos. Ao
        usar os testes com a conta conectada, as medições são enviadas para
        validar os resultados. Os segredos ficam associados à conta. A página do
        Reino consulta o Discord e os players de clipes usam serviços externos,
        que podem receber seu IP. A administração pode ativar avisos de
        publicações e denúncias no Discord.
      </p>
      <h2>Seu navegador</h2>
      <p>
        Usamos cookies de sessão e de segurança. A opção de lembrar mantém o
        login por até 14 dias com renovação pelo uso. Preferências e favoritos
        de visitante ficam neste navegador. Imagens convertidas no gerador são
        processadas localmente. A arte só vai pra galeria quando você decide
        publicar.
      </p>
      <h2>Seus dados</h2>
      <p>
        Mantemos os dados da conta enquanto ela existir. Você pode baixar uma
        cópia ou excluir a conta em{" "}
        <a className="context-link" href="/comunidade.html#conta">
          Meus dados
        </a>
        . Para pedir acesso, correção ou exclusão, chame a administração em
        particular no{" "}
        <a className="context-link" href={texts.invite}>
          Discord
        </a>
        . Podemos guardar registros de segurança para apurar abusos. Nunca
        pedimos sua senha. O Discord tem regras de privacidade próprias.
      </p>
    </article>
  );
}
