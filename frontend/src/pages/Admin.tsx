import { useState } from "react";
import { Tabs, useSite } from "../components/Shared";
import { isStaff, staticSite } from "../services/api";
import { LoginPrompt } from "./Auth";
import { EditFounder } from "../components/admin/EditFounder";
import { TemplateAdmin } from "../components/admin/TemplateAdmin";
import { People } from "../components/admin/People";
import { TextEditor } from "../components/admin/TextEditor";
import { Overview } from "../components/admin/Overview";

export function Admin() {
  const { founders, session } = useSite();
  const [tab, setTab] = useState(staticSite ? "founders" : "dashboard");
  if (!staticSite && !isStaff(session)) return <LoginPrompt />;
  const tabs: [string, string][] = [
    ["dashboard", "Visão geral"],
    ["people", "Contas"],
    ["founders", "Fundadores"],
    ["texts", "Textos"],
    ["models", "Modelos"],
  ];
  if (session.role === "Owner") tabs.push(["settings", "Configurações"]);
  return (
    <section className="wrap editor admin">
      <h1>{staticSite ? "Personalizar perfis" : "Painel do grupo"}</h1>
      {!staticSite && (
        <a className="context-link" href="/comunidade.html#moderacao">
          Moderar denúncias da comunidade
        </a>
      )}
      {staticSite ? (
        <p>
          As alterações desta prévia ficam só neste navegador. Use uma foto
          quadrada em JPG, PNG ou WebP.
        </p>
      ) : (
        <Tabs
          value={tab}
          change={setTab}
          items={tabs}
          label="Seções do painel"
        />
      )}
      {tab === "founders" &&
        founders.map((person) => (
          <EditFounder key={person.slug} person={person} />
        ))}
      {tab === "dashboard" && <Overview />}
      {tab === "people" && <People />}
      {tab === "texts" && <TextEditor />}
      {tab === "settings" && session.role === "Owner" && (
        <TextEditor settings />
      )}
      {tab === "models" && <TemplateAdmin />}
    </section>
  );
}
