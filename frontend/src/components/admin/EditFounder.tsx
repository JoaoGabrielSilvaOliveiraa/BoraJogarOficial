import { useState } from "react";
import { onError } from "../Shared";
import { preparePhoto, savePreview } from "../../services/profiles";
import { request, staticSite } from "../../services/api";
import { Portrait } from "../../pages/Group";
import type { Founder } from "../../types";

export function EditFounder({ person }: { person: Founder }) {
  const [bio, setBio] = useState(person.bio);
  const [photo, setPhoto] = useState(person.photo);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function save() {
    setBusy(true);
    try {
      if (staticSite) savePreview({ ...person, bio, photo });
      else
        await request("founders/" + person.slug, "PUT", {
          bio,
          photo: photo?.startsWith("data:") ? photo.split(",")[1] : null,
          removePhoto: !photo,
        });
      setStatus(
        staticSite ? "Prévia salva neste navegador." : "Perfil atualizado.",
      );
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="glass"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="edit-photo">
        <Portrait person={{ ...person, photo }} />
        <div>
          <h2>{person.nick}</h2>
          <p>{person.name}</p>
          <label>
            Escolher foto
            <input
              key={photo}
              type="file"
              accept="image/jpeg,image/webp,image/png"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBusy(true);
                try {
                  setPhoto(await preparePhoto(file));
                  setStatus("");
                } catch (error) {
                  onError(error);
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {photo && (
            <button
              type="button"
              className="context-link"
              onClick={() => {
                setPhoto(null);
                setStatus("");
              }}
            >
              Usar capa padrão
            </button>
          )}
        </div>
      </div>
      <label>
        Apresentação
        <textarea
          required
          rows={7}
          maxLength={800}
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
            setStatus("");
          }}
        />
      </label>
      <div className="mrow">
        <button disabled={busy || !bio.trim()} className="copy">
          {staticSite ? "Salvar prévia" : "Publicar alterações"}
        </button>
        <a className="del" href={"/" + person.slug + ".html"}>
          Ver perfil
        </a>
      </div>
      <p role="status">{status}</p>
    </form>
  );
}
