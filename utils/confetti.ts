/** Lightweight canvas confetti — one shared overlay canvas; the animation loop stops when idle. */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  round: boolean;
  gravity: number;
  age: number;
}

let canvas: HTMLCanvasElement | null = null;
let particles: Particle[] = [];
let frame = 0;

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function getCanvas(): HTMLCanvasElement {
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '60',
  });
  document.body.appendChild(canvas);
  return canvas;
}

function tick() {
  const c = getCanvas();
  const g = c.getContext('2d');
  if (!g) return;

  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);

  particles = particles.filter((p) => p.y < h + 30 && p.age < 600);
  for (const p of particles) {
    p.vx *= 0.985;
    p.vy = p.vy * 0.985 + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.age++;

    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.fillStyle = p.color;
    if (p.round) {
      g.beginPath();
      g.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    }
    g.restore();
  }

  frame = particles.length ? requestAnimationFrame(tick) : 0;
}

const start = () => {
  if (!frame) frame = requestAnimationFrame(tick);
};

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

interface BurstOptions {
  colors: string[];
  count?: number;
  /** Burst origin as a fraction of the viewport (0..1). */
  x?: number;
  y?: number;
}

/** Party-popper burst shooting up and out from a point. */
export function fireConfetti({ colors, count = 120, x = 0.5, y = 0.4 }: BurstOptions) {
  const n = reducedMotion() ? Math.round(count * 0.25) : count;
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const speed = 5 + Math.random() * 9;
    particles.push({
      x: x * w,
      y: y * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      size: 7 + Math.random() * 7,
      color: pick(colors),
      round: Math.random() < 0.3,
      gravity: 0.22,
      age: 0,
    });
  }
  start();
}

/** Gentle confetti falling from the top of the screen. */
export function confettiRain(colors: string[], count = 90) {
  const n = reducedMotion() ? Math.round(count * 0.25) : count;
  const w = window.innerWidth;
  for (let i = 0; i < n; i++) {
    particles.push({
      x: Math.random() * w,
      y: -20 - Math.random() * 300,
      vx: (Math.random() - 0.5) * 2,
      vy: 1 + Math.random() * 2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      size: 7 + Math.random() * 7,
      color: pick(colors),
      round: Math.random() < 0.3,
      gravity: 0.03,
      age: 0,
    });
  }
  start();
}
