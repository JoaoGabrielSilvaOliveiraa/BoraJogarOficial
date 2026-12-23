import { byId } from "../ui/dom.js";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = byId("fx"),
  context = canvas.getContext("2d");
let particles = [],
  animating = false;
function fitCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
fitCanvas();
addEventListener("resize", fitCanvas);
export function burst(count, colors, x, y) {
  if (still) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 6.28,
      velocity = 3 + Math.random() * 7;
    particles.push({
      x: x ?? innerWidth / 2,
      y: y ?? innerHeight / 2,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 4,
      life: 60 + Math.random() * 50,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 4,
      rotation: Math.random() * 6,
    });
  }
  if (!animating) {
    animating = true;
    requestAnimationFrame(step);
  }
}
export function rain(text, count) {
  if (still) return;
  for (let i = 0; i < count; i++)
    particles.push({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * 300,
      vx: 0,
      vy: 2 + Math.random() * 3,
      life: 220,
      symbol: text,
      size: 16 + Math.random() * 10,
    });
  if (!animating) {
    animating = true;
    requestAnimationFrame(step);
  }
}
function step() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((particle) => particle.life-- > 0);
  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    if (!particle.symbol) {
      particle.vy += 0.18;
      particle.vx *= 0.99;
    }
    context.globalAlpha = Math.min(1, particle.life / 30);
    if (particle.symbol) {
      context.font = particle.size + "px sans-serif";
      context.fillText(particle.symbol, particle.x, particle.y);
    } else {
      context.fillStyle = particle.color;
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate((particle.rotation += 0.1));
      context.fillRect(
        -particle.size / 2,
        -particle.size / 4,
        particle.size,
        particle.size / 2,
      );
      context.restore();
    }
  }
  context.globalAlpha = 1;
  if (particles.length) requestAnimationFrame(step);
  else {
    animating = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
  }
}
