import React, { memo, useEffect, useRef, useState } from 'react';
import type { Kid } from '../config/kids';
import type { Theme } from '../config/themes';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';
import { drawRaceCar, drawTrain } from '../utils/sprites';
import Card from './Card';

interface Props {
  theme: Theme;
  playLevel: Kid['playLevel'];
  best: number | null;
  onFinish: (score: number, stars: number) => void;
}

const LANES = 3;
const HEIGHT = 440;
const PLAYER_FROM_BOTTOM = 76;
/** Stars a single run can earn, so the level ladder still means something. */
const MAX_STARS_PER_RUN = 40;

const SETTINGS = {
  // Slow and gentle: bumping a cloud only wobbles the train, and the ride lasts 30 seconds.
  toddler: { speed: 150, accel: 0, maxSpeed: 150, spawnEvery: 0.9, obstacleChance: 0.2, obstacleRamp: 0, bonusChance: 0.1, lives: 0, seconds: 30 },
  // Starts easy, then speeds up with more obstacles (up to 50%) over the first ~minute. 3 lives.
  'big kid': { speed: 230, accel: 9, maxSpeed: 560, spawnEvery: 0.7, obstacleChance: 0.3, obstacleRamp: 0.2, bonusChance: 0.06, lives: 3, seconds: 0 },
};

type Kind = 'treat' | 'bonus' | 'obstacle';

interface Item {
  lane: number;
  y: number;
  kind: Kind;
  emoji: string;
  done: boolean;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  age: number;
}

interface GameState {
  items: Item[];
  popups: Popup[];
  lane: number;
  x: number;
  speed: number;
  spawnIn: number;
  elapsed: number;
  score: number;
  lives: number;
  safeFor: number;
  wobble: number;
  flash: number;
  scroll: number;
}

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

function newGame(cfg: (typeof SETTINGS)['toddler'], width: number): GameState {
  return {
    items: [],
    popups: [],
    lane: 1,
    x: width / 2,
    speed: cfg.speed,
    spawnIn: 0.6,
    elapsed: 0,
    score: 0,
    lives: cfg.lives,
    safeFor: 0,
    wobble: 0,
    flash: 0,
    scroll: 0,
  };
}

function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  s: GameState,
  theme: Theme,
  cfg: (typeof SETTINGS)['toddler'],
) {
  const r = theme.racer;
  const laneW = w / LANES;

  ctx.fillStyle = r.groundColor;
  ctx.fillRect(0, 0, w, HEIGHT);

  if (r.ground === 'road') {
    ctx.fillStyle = r.edgeColor;
    ctx.fillRect(0, 0, 8, HEIGHT);
    ctx.fillRect(w - 8, 0, 8, HEIGHT);
    ctx.strokeStyle = r.lineColor;
    ctx.lineWidth = 4;
    ctx.setLineDash([22, 18]);
    ctx.lineDashOffset = -s.scroll;
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath();
      ctx.moveTo(laneW * i, 0);
      ctx.lineTo(laneW * i, HEIGHT);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  } else {
    for (let lane = 0; lane < LANES; lane++) {
      const cx = laneW * (lane + 0.5);
      ctx.fillStyle = r.edgeColor;
      for (let y = (s.scroll % 26) - 26; y < HEIGHT; y += 26) ctx.fillRect(cx - 22, y, 44, 7);
      ctx.fillStyle = r.lineColor;
      ctx.fillRect(cx - 17, 0, 4, HEIGHT);
      ctx.fillRect(cx + 13, 0, 4, HEIGHT);
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const item of s.items) {
    if (item.done) continue;
    ctx.font = `${item.kind === 'bonus' ? 38 : 34}px ${EMOJI_FONT}`;
    ctx.fillText(item.emoji, laneW * (item.lane + 0.5), item.y);
  }

  // The player's vehicle, pointing up the road. It leans into lane changes, wobbles on a
  // bump and blinks after a crash.
  const blink = s.safeFor > 0 && Math.floor(s.safeFor * 10) % 2 === 0;
  if (!blink) {
    const lean = ((laneW * (s.lane + 0.5) - s.x) / laneW) * 0.45;
    ctx.save();
    ctx.translate(s.x, HEIGHT - PLAYER_FROM_BOTTOM);
    ctx.rotate(lean + Math.sin(s.wobble * 30) * s.wobble * 0.6);
    if (r.sprite === 'train') drawTrain(ctx, s.elapsed);
    else drawRaceCar(ctx);
    ctx.restore();
  }

  for (const p of s.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / 0.8);
    ctx.font = `bold 22px Fredoka, sans-serif`;
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 4;
    ctx.strokeText(p.text, p.x, p.y - p.age * 50);
    ctx.fillText(p.text, p.x, p.y - p.age * 50);
    ctx.globalAlpha = 1;
  }

  if (s.flash > 0) {
    ctx.fillStyle = `rgba(239, 68, 68, ${s.flash})`;
    ctx.fillRect(0, 0, w, HEIGHT);
  }

  // HUD
  ctx.font = `bold 24px Fredoka, ${EMOJI_FONT}`;
  ctx.textAlign = 'left';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillStyle = 'white';
  const label = `${theme.racer.treats[0]} ${s.score}`;
  ctx.strokeText(label, 14, 26);
  ctx.fillText(label, 14, 26);
  if (cfg.lives > 0) {
    ctx.textAlign = 'right';
    ctx.font = `20px ${EMOJI_FONT}`;
    ctx.fillText('❤️'.repeat(Math.max(0, s.lives)) + '🤍'.repeat(Math.max(0, cfg.lives - s.lives)), w - 12, 26);
  }
  if (cfg.seconds > 0) {
    const left = Math.max(0, 1 - s.elapsed / cfg.seconds);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(w / 2 - 60, 18, 120, 12);
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(w / 2 - 60, 18, 120 * left, 12);
  }
}

/** A lane-switching racer: big kids dodge obstacles as it speeds up; toddlers just catch friends. */
const RacerGame: React.FC<Props> = ({ theme, playLevel, best, onFinish }) => {
  const cfg = SETTINGS[playLevel];
  const toddler = playLevel === 'toddler';
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<GameState | null>(null);
  const frame = useRef(0);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [result, setResult] = useState<{ score: number; stars: number; newBest: boolean } | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const bestRef = useRef(best);
  bestRef.current = best;

  /** Size the canvas to its box (crisp on high-res screens) and return the drawing context. */
  const prepare = (): { ctx: CanvasRenderingContext2D; w: number } | null => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return null;
    const w = wrap.clientWidth;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(HEIGHT * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(HEIGHT * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w };
  };

  // Show the idle road with the vehicle waiting at the start.
  useEffect(() => {
    const target = prepare();
    if (target) draw(target.ctx, target.w, newGame(cfg, target.w), theme, cfg);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  const steer = (dir: -1 | 1) => {
    const s = game.current;
    if (!s) return;
    const lane = Math.min(LANES - 1, Math.max(0, s.lane + dir));
    if (lane !== s.lane) {
      s.lane = lane;
      sfx.swoosh();
    }
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        steer(e.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const finish = (s: GameState) => {
    cancelAnimationFrame(frame.current);
    game.current = null;
    const stars = Math.min(s.score, MAX_STARS_PER_RUN);
    const newBest = s.score > 0 && (bestRef.current === null || s.score > bestRef.current);
    setResult({ score: s.score, stars, newBest });
    setPhase('over');
    onFinishRef.current(s.score, stars);
    sfx.win();
    if (newBest) fireConfetti({ colors: theme.confettiColors, count: 120 });
    if (toddler) say(`Yay! You caught ${s.score} friends!`);
  };

  const start = () => {
    const target = prepare();
    if (!target) return;
    const s = newGame(cfg, target.w);
    game.current = s;
    setResult(null);
    setPhase('playing');

    let last = performance.now();
    const loop = (now: number) => {
      const view = prepare();
      if (!view || game.current !== s) return;
      const { ctx, w } = view;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const laneW = w / LANES;

      s.elapsed += dt;
      s.speed = Math.min(cfg.maxSpeed, s.speed + cfg.accel * dt);
      s.scroll = (s.scroll + s.speed * dt) % 520;
      s.x += (laneW * (s.lane + 0.5) - s.x) * Math.min(1, dt * 14);
      s.safeFor = Math.max(0, s.safeFor - dt);
      s.wobble = Math.max(0, s.wobble - dt);
      s.flash = Math.max(0, s.flash - dt * 1.5);

      // Spawn: items come a little closer together as the road speeds up.
      s.spawnIn -= dt;
      if (s.spawnIn <= 0) {
        const roll = Math.random();
        const obstacleChance = cfg.obstacleChance + Math.min(cfg.obstacleRamp, s.elapsed / 300);
        const kind: Kind = roll < obstacleChance ? 'obstacle' : roll < obstacleChance + cfg.bonusChance ? 'bonus' : 'treat';
        const r = theme.racer;
        s.items.push({
          lane: Math.floor(Math.random() * LANES),
          y: -30,
          kind,
          emoji: kind === 'obstacle' ? pick(r.obstacles) : kind === 'bonus' ? r.bonus : pick(r.treats),
          done: false,
        });
        s.spawnIn = cfg.spawnEvery * Math.sqrt(cfg.speed / s.speed);
      }

      const playerY = HEIGHT - PLAYER_FROM_BOTTOM;
      const playerLane = Math.round(s.x / laneW - 0.5);
      for (const item of s.items) {
        item.y += s.speed * dt;
        if (item.done || item.lane !== playerLane || Math.abs(item.y - playerY) > 34) continue;
        item.done = true;
        if (item.kind === 'obstacle') {
          if (toddler) {
            s.wobble = 0.5;
            sfx.puff();
          } else if (s.safeFor <= 0) {
            s.lives -= 1;
            s.safeFor = 1.2;
            s.flash = 0.45;
            sfx.crash();
          }
        } else {
          const points = item.kind === 'bonus' ? 5 : 1;
          s.score += points;
          s.popups.push({ x: laneW * (item.lane + 0.5), y: playerY - 30, text: `+${points}`, age: 0 });
          if (item.kind === 'bonus') sfx.bonus();
          else sfx.coin();
        }
      }
      s.items = s.items.filter((item) => item.y < HEIGHT + 40 && !(item.done && item.kind !== 'obstacle'));
      s.popups = s.popups.filter((p) => (p.age += dt) < 0.8);

      draw(ctx, w, s, theme, cfg);

      const over = cfg.lives > 0 ? s.lives <= 0 : s.elapsed >= cfg.seconds;
      if (over) finish(s);
      else frame.current = requestAnimationFrame(loop);
    };
    frame.current = requestAnimationFrame(loop);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    steer(e.clientX - rect.left < rect.width / 2 ? -1 : 1);
  };

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>{theme.racer.title}</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>{theme.racer.help}</p>
      <p className={`mt-1 text-sm font-bold ${theme.mutedText}`}>Best: {best ?? '—'}</p>

      <div ref={wrapRef} className="relative mt-3 w-full max-w-sm mx-auto rounded-2xl overflow-hidden shadow-inner" style={{ height: HEIGHT }}>
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          className="block w-full touch-manipulation select-none"
          style={{ height: HEIGHT }}
          aria-label={`${theme.racer.title} game`}
        />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 p-4 text-white">
            {phase === 'over' && result && (
              <div className="gift-pop">
                <p className="text-3xl font-bold drop-shadow">{toddler ? 'Toot toot! 🎉' : '🏁 Finish!'}</p>
                <p className="text-xl font-bold drop-shadow">
                  {theme.racer.treats[0]} {result.score} {result.newBest && '· New best! 🏆'}
                </p>
                <p className="text-lg font-bold text-amber-300 drop-shadow">+{result.stars} ⭐</p>
              </div>
            )}
            <button
              type="button"
              onClick={start}
              className={`px-8 py-3 rounded-full font-bold text-white text-xl shadow-lg active:scale-95 ${theme.button}`}
            >
              {phase === 'over' ? '🔄 Play again' : '▶ Start'}
            </button>
            {phase === 'ready' && <p className="text-sm font-semibold drop-shadow">👈 tap left · tap right 👉</p>}
          </div>
        )}
      </div>
    </Card>
  );
};

export default memo(RacerGame);
