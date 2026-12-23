import { imageToRows, thresholdFor } from "../domain/image.js";

function resize(image, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  return context.getImageData(0, 0, width, height);
}

export async function openImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("Escolha uma imagem.");
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const scale = Math.min(
      1,
      64 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const sample = resize(
      image,
      Math.max(1, Math.round(image.naturalWidth * scale)),
      Math.max(1, Math.round(image.naturalHeight * scale)),
    );
    return { image, threshold: thresholdFor(sample.data) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function convertImage(image, width, options) {
  if (!image) return [];
  const ratio = image.naturalHeight / image.naturalWidth;
  let height = Math.max(
    1,
    Math.min(
      512,
      Math.round(width * ratio * options.aspect * (options.half ? 1 : 0.5)),
    ),
  );
  if (options.half && height % 2) height++;
  return imageToRows(resize(image, width, height), options);
}
