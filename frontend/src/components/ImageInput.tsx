import { useMemo, useState, useRef, useEffect } from "react";
import { openImage, convertImage } from "../services/images.js";
import { onError } from "./Shared";
export function useImage(width: number) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [threshold, setThreshold] = useState(128);
  const [half, setHalf] = useState(true);
  const [dither, setDither] = useState(false);
  const [invert, setInvert] = useState(false);
  const [aspect, setAspect] = useState(1);
  const last = useRef(0);
  useEffect(
    () => () => {
      last.current++;
    },
    [],
  );
  async function upload(file?: File) {
    if (!file) return;
    const id = ++last.current;
    try {
      const result = await openImage(file);
      if (id === last.current) {
        setImage(result.image);
        setThreshold(result.threshold);
      }
    } catch {
      onError(
        Error("Não consegui abrir o arquivo. Use uma imagem PNG ou JPG."),
      );
    }
  }
  const rows = useMemo(
    () =>
      convertImage(image, width, { threshold, half, invert, dither, aspect }),
    [image, width, threshold, half, dither, invert, aspect],
  );
  const controls = (
    <div>
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files[0]);
        }}
      >
        {image ? "Trocar imagem" : "Escolha ou arraste uma imagem aqui"}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
      <label>
        Claro / escuro · {threshold}
        <input
          type="range"
          min="0"
          max="255"
          value={threshold}
          onChange={(e) => setThreshold(+e.target.value)}
        />
      </label>
      <div className="row">
        <label>
          Estilo
          <select
            value={half ? "half" : "full"}
            onChange={(e) => setHalf(e.target.value === "half")}
          >
            <option value="half">Detalhado (▀ ▄ █)</option>
            <option value="full">Simples (█)</option>
          </select>
        </label>
        <label>
          Altura
          <select value={aspect} onChange={(e) => setAspect(+e.target.value)}>
            <option value="1">Normal</option>
            <option value="0.8">Mais baixa</option>
            <option value="1.25">Mais alta</option>
          </select>
        </label>
      </div>
      <label className="chk">
        <input
          type="checkbox"
          checked={invert}
          onChange={(e) => setInvert(e.target.checked)}
        />
        Inverter
      </label>
      <label className="chk">
        <input
          type="checkbox"
          checked={dither}
          onChange={(e) => setDither(e.target.checked)}
        />
        Pontilhado
      </label>
      <p className="hint">A imagem é convertida no seu dispositivo.</p>
    </div>
  );
  return { rows, controls };
}
