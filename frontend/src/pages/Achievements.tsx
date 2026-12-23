import { useEffect, useState } from "react";
import { Kicker, useSite } from "../components/Shared";
import secrets from "../data/secrets.json";
export function Achievements() {
  const { session } = useSite();
  const [hint, setHint] = useState("");
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => {
    function update(e: Event) {
      setFound((e as CustomEvent<string[]>).detail);
    }
    window.addEventListener("btg-progress", update);
    return () => window.removeEventListener("btg-progress", update);
  }, []);
  return (
    <section className="wrap page-start achievements">
      <Kicker>Segredos do Reino</Kicker>
      <h1>
        Suas <span className="gold">conquistas</span>
      </h1>
      <p>
        Procure pistas nas páginas do grupo. Pra começar, digite <b>ace</b> fora
        de um campo de texto ou clique cinco vezes no dragão da página inicial.
      </p>
      <form
        className="try-secret"
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem(
            "word",
          ) as HTMLInputElement;
          const key = input.value.trim().toLowerCase();
          const eggs = (
            window as Window & { BJ?: { eggs?: Record<string, () => void> } }
          ).BJ?.eggs;
          if (!eggs)
            return setHint(
              "Carregando os segredos. Tente de novo em instantes.",
            );
          const code =
            key === "pentakill"
              ? "penta"
              : key === "za warudo"
                ? "zawarudo"
                : key;
          if (!Object.hasOwn(eggs, code))
            return setHint("Não foi dessa vez. Experimente outra palavra.");
          setHint("");
          input.value = "";
          input.blur();
          eggs[code]();
        }}
      >
        <input
          aria-label="Palavra secreta"
          name="word"
          maxLength={24}
          placeholder="Digite uma palavra secreta"
          autoComplete="off"
          autoCapitalize="none"
          required
        />
        <button className="btn primary">Testar</button>
      </form>
      {hint && <p role="status">{hint}</p>}
      <div className="collection">
        <strong>
          {found.length} de {secrets.length} encontrados
        </strong>
        <progress
          max={secrets.length}
          value={found.length}
          aria-label="Segredos encontrados"
        />
        <p>
          {session.user
            ? "Progresso de " + session.user.username
            : "Progresso de visitante, salvo neste navegador."}
        </p>
      </div>
      <div className="secret-list">
        {secrets.map(([key, icon, name], i) => (
          <div key={key} className={found.includes(key) ? "unlocked" : ""}>
            <span aria-hidden="true">{found.includes(key) ? icon : "✦"}</span>
            <strong>
              {found.includes(key)
                ? name
                : "Segredo " + String(i + 1).padStart(2, "0")}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
