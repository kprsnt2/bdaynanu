import React, { memo, useEffect, useReducer, useRef, useState } from 'react';
import type { Kid } from '../config/kids';
import type { Theme } from '../config/themes';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';
import Card from './Card';

interface Props {
  theme: Theme;
  playLevel: Kid['playLevel'];
  best: number | null;
  wins: number;
  onFinish: (firesOut: number, stars: number, won: boolean) => void;
}

const TICK_MS = 100;

const RULES = {
  // One fire at a time, one tap puts it out, nothing spreads. Put out 8 to save the town.
  toddler: { buildings: 3, maxFires: 1, spawnMs: [1400, 1400], growMs: 4000, maxSize: 2, spreadMs: 0, tank: 0, goal: 8, seconds: 0, loseAt: 0 },
  // Fires come faster over 60 s, grow (big ones need more sprays) and spread if left too long.
  // The tank runs dry, so refill at the hydrant. Four fires at once and the game is over.
  'big kid': { buildings: 6, maxFires: 6, spawnMs: [1800, 750], growMs: 2600, maxSize: 3, spreadMs: 3200, tank: 12, goal: 0, seconds: 60, loseAt: 4 },
};

const CHEERS = ['Yay!', 'Hooray!', 'Splash!', 'Great job!', 'Fire is out!'];
const FIRE_SIZES = ['', 'text-3xl', 'text-5xl', 'text-6xl'];

interface Fire {
  size: number;
  grewAt: number;
  bigSince: number;
}

interface Game {
  fires: (Fire | null)[];
  elapsed: number;
  nextSpawn: number;
  out: number;
  water: number;
  refillUntil: number;
}

interface Spray {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

const pickIndex = (indexes: number[]) => indexes[Math.floor(Math.random() * indexes.length)];

/** Buildings sit in rows of 3; fires spread to the building beside, above or below. */
const neighbours = (i: number, count: number) =>
  [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((n) => n >= 0 && n < count);

let nextId = 0;

const FireRescueGame: React.FC<Props> = ({ theme, playLevel, best, wins, onFinish }) => {
  const toddler = playLevel === 'toddler';
  const rules = RULES[playLevel];
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [result, setResult] = useState<{ out: number; stars: number; won: boolean } | null>(null);
  const [sprays, setSprays] = useState<Spray[]>([]);
  const [steam, setSteam] = useState<Record<number, number>>({});
  const [, render] = useReducer((n: number) => n + 1, 0);
  const game = useRef<Game | null>(null);
  const tick = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLSpanElement>(null);
  const buildingRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => () => window.clearInterval(tick.current), []);

  const finish = (won: boolean) => {
    const g = game.current;
    if (!g) return;
    window.clearInterval(tick.current);
    const stars = toddler ? 10 : Math.min(40, g.out + (won ? 10 : 0));
    setResult({ out: g.out, stars, won });
    setPhase('over');
    onFinishRef.current(g.out, stars, won);
    if (won) {
      sfx.win();
      fireConfetti({ colors: theme.confettiColors, count: 160 });
      if (toddler) say('Hooray! You saved the whole town!');
    } else {
      sfx.crash();
    }
  };

  const step = () => {
    const g = game.current;
    if (!g) return;
    g.elapsed += TICK_MS;
    const burning = g.fires.flatMap((f, i) => (f ? [i] : []));

    // New fires
    if (g.elapsed >= g.nextSpawn && burning.length < rules.maxFires) {
      const free = g.fires.flatMap((f, i) => (f ? [] : [i]));
      if (free.length) {
        g.fires[pickIndex(free)] = { size: 1, grewAt: g.elapsed, bigSince: 0 };
        if (toddler) sfx.siren();
      }
      const progress = rules.seconds ? Math.min(1, g.elapsed / (rules.seconds * 1000)) : 0;
      g.nextSpawn = g.elapsed + rules.spawnMs[0] + (rules.spawnMs[1] - rules.spawnMs[0]) * progress;
    }

    // Fires grow, and big ones left alone spread next door
    g.fires.forEach((fire, i) => {
      if (!fire) return;
      if (fire.size < rules.maxSize && g.elapsed - fire.grewAt >= rules.growMs) {
        fire.size += 1;
        fire.grewAt = g.elapsed;
        if (fire.size === rules.maxSize) fire.bigSince = g.elapsed;
      }
      if (rules.spreadMs && fire.size === rules.maxSize && g.elapsed - fire.bigSince >= rules.spreadMs) {
        const next = neighbours(i, rules.buildings).filter((n) => !g.fires[n]);
        if (next.length) {
          g.fires[pickIndex(next)] = { size: 1, grewAt: g.elapsed, bigSince: 0 };
          sfx.knock();
        }
        fire.bigSince = g.elapsed;
      }
    });

    if (g.refillUntil && g.elapsed >= g.refillUntil) {
      g.water = rules.tank;
      g.refillUntil = 0;
      sfx.coin();
    }

    render();
    const nowBurning = g.fires.filter(Boolean).length;
    if (rules.loseAt && nowBurning >= rules.loseAt) finish(false);
    else if (rules.seconds && g.elapsed >= rules.seconds * 1000) finish(true);
  };

  const start = () => {
    game.current = {
      fires: Array(rules.buildings).fill(null),
      elapsed: 0,
      nextSpawn: 600,
      out: 0,
      water: rules.tank,
      refillUntil: 0,
    };
    setResult(null);
    setSprays([]);
    setSteam({});
    setPhase('playing');
    sfx.siren();
    if (toddler) say('Nee-naw! Fire truck to the rescue!');
    window.clearInterval(tick.current);
    tick.current = window.setInterval(step, TICK_MS);
  };

  const showSpray = (i: number) => {
    const area = areaRef.current?.getBoundingClientRect();
    const truck = truckRef.current?.getBoundingClientRect();
    const target = buildingRefs.current[i]?.getBoundingClientRect();
    if (!area || !truck || !target) return;
    const x = truck.left + truck.width / 2 - area.left;
    const y = truck.top - area.top;
    const spray = {
      id: nextId++,
      x,
      y,
      dx: target.left + target.width / 2 - area.left - x,
      dy: target.top + target.height * 0.35 - area.top - y,
    };
    setSprays((prev) => [...prev, spray]);
    window.setTimeout(() => setSprays((prev) => prev.filter((s) => s.id !== spray.id)), 450);
  };

  const sprayAt = (i: number) => {
    const g = game.current;
    if (phase !== 'playing' || !g) return;
    const fire = g.fires[i];
    if (!fire) return;
    if (rules.tank) {
      if (g.refillUntil || g.water <= 0) {
        sfx.knock();
        return;
      }
      g.water -= 1;
    }
    sfx.spray();
    showSpray(i);
    fire.size = toddler ? 0 : fire.size - 1;
    if (fire.size <= 0) {
      g.fires[i] = null;
      g.out += 1;
      sfx.puff();
      setSteam((prev) => ({ ...prev, [i]: nextId++ }));
      if (toddler) {
        say(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
        g.nextSpawn = g.elapsed + 1200;
      }
    } else {
      fire.grewAt = g.elapsed;
    }
    render();
    if (rules.goal && g.out >= rules.goal) finish(true);
  };

  const refill = () => {
    const g = game.current;
    if (phase !== 'playing' || !g || g.refillUntil || g.water === rules.tank) return;
    g.refillUntil = g.elapsed + 1200;
    sfx.swoosh();
    render();
  };

  const g = game.current;
  const fires = g?.fires ?? Array(rules.buildings).fill(null);
  const burning = fires.filter(Boolean).length;

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>{theme.fire.title}</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>{theme.fire.help}</p>
      <p className={`mt-1 text-sm font-bold ${theme.mutedText}`}>
        {toddler ? `Towns saved: ${wins}` : `Best: ${best ?? '—'} fires out`}
      </p>

      <div ref={areaRef} className="relative mt-3 w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-sky-200 to-sky-50 shadow-inner">
        {/* Score, timer and warnings */}
        <div className="flex items-center justify-between px-3 pt-2 text-sm font-bold text-slate-700">
          <span>🧯 {g?.out ?? 0}{rules.goal ? ` / ${rules.goal}` : ''}</span>
          {rules.seconds > 0 && (
            <div className="h-2.5 w-24 rounded-full bg-white/70 overflow-hidden">
              <div
                className="h-full bg-red-500 transition-[width] duration-100"
                style={{ width: `${Math.max(0, 100 - ((g?.elapsed ?? 0) / (rules.seconds * 10)))}%` }}
              />
            </div>
          )}
          {rules.loseAt > 0 && (
            <span className={burning >= rules.loseAt - 1 ? 'text-red-600 animate-pulse' : ''}>
              🔥 {burning}/{rules.loseAt}
            </span>
          )}
        </div>

        {/* Buildings */}
        <div className={`grid grid-cols-3 gap-2 px-3 pt-3 ${toddler ? 'pb-6' : 'pb-3'}`}>
          {fires.map((fire, i) => (
            <button
              key={i}
              ref={(el) => {
                buildingRefs.current[i] = el;
              }}
              type="button"
              onClick={() => sprayAt(i)}
              className={`relative flex items-end justify-center rounded-2xl touch-manipulation transition-colors ${
                toddler ? 'h-32' : 'h-24'
              } ${fire ? 'bg-orange-200/80 ring-4 ring-orange-400' : 'bg-white/50'}`}
              aria-label={fire ? `Building on fire, size ${fire.size}` : 'Building'}
            >
              <span className={`${toddler ? 'text-7xl' : 'text-5xl'} leading-none pb-1`}>
                {theme.fire.buildings[i % theme.fire.buildings.length]}
              </span>
              {fire && (
                <span className={`absolute left-1/2 top-1 -translate-x-1/2 ${FIRE_SIZES[fire.size]}`}>
                  <span className="inline-block fire-flicker">🔥</span>
                </span>
              )}
              {steam[i] !== undefined && !fire && (
                <span key={steam[i]} className="absolute left-1/2 top-2 -translate-x-1/2 text-3xl smoke">
                  💨
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Fire truck, water tank and hydrant */}
        <div className="relative flex items-end justify-center gap-4 border-t-4 border-slate-400 bg-slate-300/70 px-3 pb-2 pt-1">
          {rules.tank > 0 && (
            <div className="flex flex-col items-center text-xs font-bold text-slate-700">
              <span>💧 Tank</span>
              <div className="mt-1 h-3 w-16 rounded-full bg-white/80 overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-300 ${g?.refillUntil ? 'bg-sky-300 animate-pulse' : 'bg-sky-500'}`}
                  style={{ width: `${((g?.refillUntil ? rules.tank : g?.water ?? rules.tank) / rules.tank) * 100}%` }}
                />
              </div>
            </div>
          )}
          <span ref={truckRef} className="text-6xl leading-none" aria-hidden="true">
            🚒
          </span>
          {rules.tank > 0 && (
            <button
              type="button"
              onClick={refill}
              className={`flex flex-col items-center rounded-xl px-2 py-1 text-xs font-bold text-slate-700 active:scale-95 ${
                g && g.water <= 3 && !g.refillUntil && phase === 'playing' ? 'bg-sky-200 ring-2 ring-sky-500 animate-pulse' : 'bg-white/60'
              }`}
              aria-label="Refill the water tank"
            >
              <span className="text-3xl leading-none">🚰</span>
              {g?.refillUntil ? 'Filling…' : 'Refill'}
            </button>
          )}
        </div>

        {sprays.map((s) => (
          <span
            key={s.id}
            className="spray-fly pointer-events-none absolute text-3xl"
            style={{ left: s.x, top: s.y, ['--dx' as string]: `${s.dx}px`, ['--dy' as string]: `${s.dy}px` }}
            aria-hidden="true"
          >
            💦
          </span>
        ))}

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 p-4 text-white">
            {phase === 'over' && result && (
              <div className="gift-pop">
                <p className="text-3xl font-bold drop-shadow">
                  {result.won ? (toddler ? 'You saved the town! 🎉' : 'Town saved! 🏆') : 'Too many fires! 🔥'}
                </p>
                <p className="text-xl font-bold drop-shadow">🧯 {result.out} fires out</p>
                <p className="text-lg font-bold text-amber-300 drop-shadow">+{result.stars} ⭐</p>
              </div>
            )}
            <button
              type="button"
              onClick={start}
              className={`px-8 py-3 rounded-full font-bold text-white text-xl shadow-lg active:scale-95 ${theme.button}`}
            >
              {phase === 'over' ? '🔄 Play again' : '🚒 Start'}
            </button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default memo(FireRescueGame);
