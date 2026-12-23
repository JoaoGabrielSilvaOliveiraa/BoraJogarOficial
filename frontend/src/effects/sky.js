import { byId } from "../ui/dom.js";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = byId("sky"),
  context = canvas.getContext("2d");
let width,
  height,
  stars = [],
  pointerX = 0,
  pointerY = 0,
  comet = null;
function size() {
  const density = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = width * density;
  canvas.height = height * density;
  context.setTransform(density, 0, 0, density, 0, 0);
  stars = Array.from({ length: Math.round((width * height) / 7000) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    depth: Math.random() * 0.9 + 0.1,
    phase: Math.random() * 6.28,
  }));
}
size();
addEventListener("resize", size);
addEventListener("pointermove", (e) => {
  pointerX = e.clientX / width - 0.5;
  pointerY = e.clientY / height - 0.5;
});
function frame(time) {
  if (window.BJ?.timeStopped) return void requestAnimationFrame(frame);
  context.clearRect(0, 0, width, height);
  for (const star of stars) {
    const brightness =
      0.35 + 0.65 * Math.abs(Math.sin((time / 1400) * star.depth + star.phase));
    context.globalAlpha = brightness * star.depth;
    context.fillStyle = star.depth > 0.8 ? "#fff3cf" : "#cfe3ff";
    const x = star.x - pointerX * 30 * star.depth,
      y = star.y - pointerY * 30 * star.depth - scrollY * 0.05 * star.depth;
    context.fillRect(
      ((x % width) + width) % width,
      ((y % height) + height) % height,
      star.depth * 1.8,
      star.depth * 1.8,
    );
  }
  if (!comet && Math.random() < 0.004)
    comet = {
      x: Math.random() * width * 0.7 + width * 0.3,
      y: Math.random() * height * 0.3,
      length: 0,
    };
  if (comet) {
    comet.length += 14;
    const gradient = context.createLinearGradient(
      comet.x,
      comet.y,
      comet.x - comet.length,
      comet.y + comet.length * 0.45,
    );
    gradient.addColorStop(0, "#fff3cf");
    gradient.addColorStop(1, "transparent");
    context.globalAlpha = Math.max(0, 1 - comet.length / 600);
    context.strokeStyle = gradient;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(comet.x, comet.y);
    context.lineTo(
      comet.x - Math.min(comet.length, 160),
      comet.y + Math.min(comet.length, 160) * 0.45,
    );
    context.stroke();
    comet.x -= 10;
    comet.y += 4.5;
    if (comet.length > 600) comet = null;
  }
  context.globalAlpha = 1;
  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
