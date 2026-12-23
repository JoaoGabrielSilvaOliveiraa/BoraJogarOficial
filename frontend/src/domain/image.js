// Composite transparent pixels over white before calculating brightness.
function luminance(data, i) {
  const opacity = data[i + 3] / 255;
  return (
    (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) * opacity +
    255 * (1 - opacity)
  );
}

// Otsu threshold immediately above the last shade in the dark class.
export function thresholdFor(data) {
  const histogram = new Uint32Array(256);
  const total = data.length / 4;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const level = Math.round(luminance(data, i));
    histogram[level]++;
    sum += level;
  }
  let count = 0,
    subtotal = 0,
    best = 0,
    threshold = 128;
  for (let i = 0; i < 255; i++) {
    count += histogram[i];
    subtotal += histogram[i] * i;
    if (count === 0 || count === total) continue;
    const diff = subtotal / count - (sum - subtotal) / (total - count);
    const variance = count * (total - count) * diff * diff;
    if (variance > best) {
      best = variance;
      threshold = i + 1;
    }
  }
  return threshold;
}

// Floyd–Steinberg distributes the error to unprocessed neighboring pixels.
function distribute(levels, index, width, error) {
  const left = index % width !== 0;
  const right = (index + 1) % width !== 0;
  if (right) levels[index + 1] += (error * 7) / 16;
  if (index + width >= levels.length) return;
  if (left) levels[index + width - 1] += (error * 3) / 16;
  levels[index + width] += (error * 5) / 16;
  if (right) levels[index + width + 1] += error / 16;
}

export function imageToRows(
  { data, width, height },
  { half, threshold, invert, dither },
) {
  const levels = Float32Array.from({ length: width * height }, (_, i) =>
    luminance(data, i * 4),
  );
  const filled = new Uint8Array(levels.length);
  for (let i = 0; i < levels.length; i++) {
    const dark = levels[i] < threshold;
    filled[i] = dark !== Boolean(invert) ? 1 : 0;
    if (dither) distribute(levels, i, width, levels[i] - (dark ? 0 : 255));
  }
  const rows = [];
  for (let y = 0; y < height; y += half ? 2 : 1) {
    let line = "";
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const top = filled[index];
      const bottom = half ? (filled[index + width] ?? 0) : top;
      line += "░▀▄█"[top + 2 * bottom];
    }
    rows.push(line);
  }
  while (rows.length && /^░+$/.test(rows[0])) rows.shift();
  while (rows.length && /^░+$/.test(rows.at(-1))) rows.pop();
  return rows;
}
