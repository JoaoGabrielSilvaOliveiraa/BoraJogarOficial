import { read, save } from "./storage.js";
import type { Founder } from "../types";
import founders from "../../../content/founders.json";

export function localProfiles(): Founder[] {
  return founders.map((founder) => ({
    ...founder,
    ...read("bj-founder-" + founder.slug, {}),
  }));
}
export function savePreview(founder: Founder) {
  if (
    !save("bj-founder-" + founder.slug, {
      bio: founder.bio,
      photo: founder.photo,
    })
  ) {
    throw Error(
      "Não foi possível salvar a prévia. Confira o espaço do navegador.",
    );
  }
}

// Re-encode the crop to strip the source image metadata.
export async function preparePhoto(file: File) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error("Use uma foto JPG, PNG ou WebP de até 12 MB.");
  const picture = await createImageBitmap(file);
  try {
    const size = Math.min(1080, picture.width, picture.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const crop = Math.min(picture.width, picture.height);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(
      picture,
      (picture.width - crop) / 2,
      (picture.height - crop) / 2,
      crop,
      crop,
      0,
      0,
      size,
      size,
    );
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    picture.close();
  }
}
