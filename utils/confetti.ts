/** Lightweight canvas confetti and fireworks — one shared overlay canvas; the animation loop stops when idle. */

interface Particle {
  kind: 'confetti' | 'spark' | 'rocket';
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
  drag: number;
  age: number;
  maxAge: number;
  /** Rockets only: called when the rocket bursts. */
  onBurst?: () => void;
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

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

function burst(rocket: Particle) {
  const count = reducedMotion() ? 25 : 70;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    const speed = 1.5 + Math.random() * 4;
    particles.push({
      kind: 'spark',
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: 0,
      vr: 0,
      size: 2 + Math.random(),
      color: Math.random() < 0.2 ? '#FFF7CC' : rocket.color,
      round: true,
      gravity: 0.04,
      drag: 0.965,
      age: 0,
      maxAge: 55 + Math.random() * 30,
    });
  }
  rocket.onBurst?.();
}

function draw(g: CanvasRenderingContext2D, p: Particle) {
  if (p.kind === 'confetti') {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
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
    return;
  }

  // Sparks and rockets glow ('lighter' adds light, which looks best on the night-sky overlay).
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = p.kind === 'spark' ? Math.max(0, 1 - p.age / p.maxAge) : 1;
  g.fillStyle = p.color;
  if (p.kind === 'rocket') {
    g.strokeStyle = p.color;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
    g.stroke();
  }
  g.beginPath();
  g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  g.fill();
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
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);

  const current = particles;
  particles = []; // sparks from rockets bursting this frame land here and start moving next frame
  const alive: Particle[] = [];
  for (const p of current) {
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.age++;

    if (p.kind === 'rocket' && p.vy >= -0.6) {
      burst(p);
      continue;
    }
    if (p.age >= p.maxAge || p.y > h + 30) continue;
    alive.push(p);
    draw(g, p);
  }
  particles = alive.concat(particles);

  frame = particles.length ? requestAnimationFrame(tick) : 0;
}

const start = () => {
  if (!frame) frame = requestAnimationFrame(tick);
};

interface BurstOptions {
  colors: string[];
  count?: number;
  /** Burst origin as a fraction of the viewport (0..1). */
  x?: number;
  y?: number;
}

const confetti = (props: Pick<Particle, 'x' | 'y' | 'vx' | 'vy' | 'color' | 'gravity'>): Particle => ({
  kind: 'confetti',
  rot: Math.random() * Math.PI * 2,
  vr: (Math.random() - 0.5) * 0.3,
  size: 7 + Math.random() * 7,
  round: Math.random() < 0.3,
  drag: 0.985,
  age: 0,
  maxAge: 600,
  ...props,
});

/** Party-popper burst shooting up and out from a point. */
export function fireConfetti({ colors, count = 120, x = 0.5, y = 0.4 }: BurstOptions) {
  const n = reducedMotion() ? Math.round(count * 0.25) : count;
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const speed = 5 + Math.random() * 9;
    particles.push(
      confetti({
        x: x * w,
        y: y * h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: pick(colors),
        gravity: 0.22,
      }),
    );
  }
  start();
}

/** Gentle confetti falling from the top of the screen. */
export function confettiRain(colors: string[], count = 90) {
  const n = reducedMotion() ? Math.round(count * 0.25) : count;
  const w = window.innerWidth;
  for (let i = 0; i < n; i++) {
    particles.push(
      confetti({
        x: Math.random() * w,
        y: -20 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 2,
        vy: 1 + Math.random() * 2,
        color: pick(colors),
        gravity: 0.03,
      }),
    );
  }
  start();
}

interface FireworksOptions {
  colors: string[];
  rockets?: number;
  /** Rockets are spread over this many milliseconds. */
  durationMs?: number;
  onLaunch?: () => void;
  onBurst?: () => void;
}

/** A fireworks show: rockets whoosh up from the bottom and burst into glowing sparks. */
export function launchFireworks({ colors, rockets = 12, durationMs = 4500, onLaunch, onBurst }: FireworksOptions) {
  const n = reducedMotion() ? Math.ceil(rockets / 3) : rockets;
  const gravity = 0.12;
  for (let i = 0; i < n; i++) {
    window.setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const rise = h * (0.45 + Math.random() * 0.3);
      particles.push({
        kind: 'rocket',
        x: w * (0.15 + Math.random() * 0.7),
        y: h + 10,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -Math.sqrt(2 * gravity * rise),
        rot: 0,
        vr: 0,
        size: 2.5,
        color: pick(colors),
        round: true,
        gravity,
        drag: 1,
        age: 0,
        maxAge: 400,
        onBurst,
      });
      onLaunch?.();
      start();
    }, (i / n) * durationMs + Math.random() * 250);
  }
}
