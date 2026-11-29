import React, { memo, useEffect, useRef, useState } from 'react';
import type { Kid } from '../config/kids';
import type { Sticker, Theme } from '../config/themes';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';
import Card from './Card';

interface Props {
  theme: Theme;
  playLevel: Kid['playLevel'];
  bestLevel: number;
  finds: number;
  /** A toy was found. `level` is the shuffle level cleared (big kids) or 0 (toddlers). */
  onFound: (stars: number, level: number) => void;
}

interface Cup {
  id: number;
  slot: number;
  hasToy: boolean;
}

type Phase = 'intro' | 'showing' | 'shuffling' | 'guess' | 'found' | 'missed';

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const makeCups = (count: number): Cup[] => {
  const toyAt = Math.floor(Math.random() * count);
  return Array.from({ length: count }, (_, i) => ({ id: i, slot: i, hasToy: i === toyAt }));
};

/** Big kids: more swaps, faster, and a 4th garage from level 5. */
const shuffleFor = (level: number) => ({
  count: level >= 5 ? 4 : 3,
  swaps: 2 + level,
  ms: Math.max(220, 650 - level * 50),
});

/** Toddlers: slow, gentle swaps — one at first, then up to three as they get the hang of it. */
const toddlerShuffle = (round: number) => ({
  count: 3,
  swaps: Math.min(3, 1 + Math.floor((round - 1) / 3)),
  ms: 950,
});

/**
 * Toddlers: a toy hides in a box, the boxes swap slowly, and they tap to find it (wrong boxes
 * just say "not here"). Big kids: a shell game that gets faster and trickier every level.
 */
const HideSeekGame: React.FC<Props> = ({ theme, playLevel, bestLevel, finds, onFound }) => {
  const toddler = playLevel === 'toddler';
  const [phase, setPhase] = useState<Phase>('intro');
  const [level, setLevel] = useState(1);
  const [cups, setCups] = useState<Cup[]>(() => makeCups(3));
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [toy, setToy] = useState<Sticker>(() => pick(theme.hide.toys));
  const [swapMs, setSwapMs] = useState(500);
  const [message, setMessage] = useState('');
  /** The two boxes swapping right now: one hops over the top, the other ducks under. */
  const [moving, setMoving] = useState<{ key: number; up: number; down: number } | null>(null);
  const cupsRef = useRef(cups);
  const rounds = useRef(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const startRound = (roundLevel: number) => {
    clearTimers();
    rounds.current += 1;
    const { count, swaps, ms } = toddler ? toddlerShuffle(rounds.current) : shuffleFor(roundLevel);
    const fresh = makeCups(count);
    // A different toy every round.
    const nextToy = pick(theme.hide.toys.filter((t) => t.id !== toy.id));
    cupsRef.current = fresh;
    setLevel(roundLevel);
    setCups(fresh);
    setToy(nextToy);
    setSwapMs(ms);
    setMoving(null);
    setMessage(toddler ? `Look! ${nextToy.name} is hiding…` : `Watch the ${nextToy.name}!`);
    // Show where the toy is, then close the lids.
    setOpen(new Set(fresh.filter((c) => c.hasToy).map((c) => c.id)));
    setPhase('showing');
    if (toddler) say(`Look! ${nextToy.name} is hiding!`);

    later(() => {
      setOpen(new Set());
      sfx.swoosh();
      setPhase('shuffling');
      setMessage(toddler ? `Watch ${nextToy.name}… where is it going? 👀` : 'Shuffling… keep your eyes on it! 👀');
      for (let k = 0; k < swaps; k++) {
        later(() => {
          const a = Math.floor(Math.random() * count);
          let b = Math.floor(Math.random() * (count - 1));
          if (b >= a) b++;
          const prev = cupsRef.current;
          const up = prev.find((c) => c.slot === a)?.id ?? -1;
          const down = prev.find((c) => c.slot === b)?.id ?? -1;
          const next = prev.map((c) => (c.slot === a ? { ...c, slot: b } : c.slot === b ? { ...c, slot: a } : c));
          cupsRef.current = next;
          setCups(next);
          setMoving({ key: rounds.current * 100 + k, up, down });
          sfx.swoosh();
        }, 600 + k * (ms + 80));
      }
      later(() => {
        setMoving(null);
        setPhase('guess');
        setMessage(toddler ? `Where is ${nextToy.name}? Tap a box!` : `Which garage has the ${nextToy.name}?`);
        if (toddler) say(`Where is ${nextToy.name}?`);
      }, 600 + swaps * (ms + 80) + 150);
    }, toddler ? 1600 : 1300);
  };

  const choose = (cup: Cup) => {
    if (phase !== 'guess' || open.has(cup.id)) return;

    if (cup.hasToy) {
      setOpen((prev) => new Set(prev).add(cup.id));
      setPhase('found');
      sfx.giggle();
      fireConfetti({ colors: theme.confettiColors, count: 70 });
      if (toddler) {
        setMessage(`Peek-a-boo! You found ${toy.name}! 🎉`);
        say(`Peek-a-boo! You found ${toy.name}!`);
        onFound(2, 0);
        later(() => startRound(1), 2600);
      } else {
        const stars = level * 2 + 2;
        setMessage(`You found the ${toy.name}! Level ${level} cleared · +${stars} ⭐`);
        onFound(stars, level);
      }
      return;
    }

    if (toddler) {
      // No losing for little ones: peek inside, then close it and keep looking.
      setOpen((prev) => new Set(prev).add(cup.id));
      setMessage('Not here! Try another box 🙈');
      sfx.knock();
      say('Not here!');
      later(() => {
        setOpen((prev) => {
          const next = new Set(prev);
          next.delete(cup.id);
          return next;
        });
        setMessage(`Where is ${toy.name}? Tap a box!`);
      }, 1000);
      return;
    }

    const toyCup = cups.find((c) => c.hasToy);
    setOpen(new Set([cup.id, ...(toyCup ? [toyCup.id] : [])]));
    setPhase('missed');
    sfx.crash();
    setMessage(`Oops! The ${toy.name} was over here. You reached level ${level}!`);
  };

  const count = cups.length;
  const busy = phase === 'showing' || phase === 'shuffling';

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>{theme.hide.title}</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>{theme.hide.help}</p>
      <p className={`mt-1 text-sm font-bold ${theme.mutedText}`}>
        {toddler ? `Friends found: ${finds}` : `Level ${level} · Best: ${bestLevel || '—'}`}
      </p>

      <div className="relative mx-auto mt-6 w-full max-w-sm h-44">
        {cups.map((cup) => {
          const isOpen = open.has(cup.id);
          return (
            <button
              key={cup.id}
              type="button"
              onClick={() => choose(cup)}
              disabled={phase !== 'guess'}
              className="absolute bottom-0 h-40 w-[22%] -translate-x-1/2 touch-manipulation"
              style={{
                left: `${((cup.slot + 0.5) / count) * 100}%`,
                transition: `left ${swapMs}ms ease-in-out`,
                zIndex: moving?.up === cup.id ? 3 : isOpen ? 1 : 2,
              }}
              aria-label={
                isOpen
                  ? cup.hasToy
                    ? phase === 'showing'
                      ? `The ${toy.name} is in here`
                      : `Found the ${toy.name}`
                    : 'Empty'
                  : `Box ${cup.slot + 1}`
              }
            >
              <span
                key={moving && (moving.up === cup.id || moving.down === cup.id) ? moving.key : 'still'}
                className={`absolute inset-0 ${
                  moving?.up === cup.id ? 'swap-arc-up' : moving?.down === cup.id ? 'swap-arc-down' : ''
                }`}
                style={{ animationDuration: `${swapMs}ms` }}
              >
                {/* What's underneath */}
                <span className="absolute bottom-1 inset-x-0 text-5xl">
                  {cup.hasToy ? (
                    <span className={`inline-block ${isOpen && (phase === 'found' || phase === 'missed') ? 'toy-pop' : ''}`}>
                      {toy.emoji}
                    </span>
                  ) : isOpen ? (
                    <span className="text-3xl opacity-50">💨</span>
                  ) : null}
                </span>
                {/* The lid / garage door */}
                <span
                  className={`absolute bottom-0 inset-x-0 h-28 rounded-t-[2rem] rounded-b-lg shadow-lg border-b-4 border-black/15 flex items-center justify-center text-3xl transition-transform duration-500 ${theme.button}`}
                  style={{ transform: isOpen ? 'translateY(-72%)' : 'translateY(0)' }}
                >
                  {theme.hide.coverEmoji}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mx-auto h-3 w-full max-w-sm rounded-full bg-black/10" />

      <p className={`mt-4 min-h-[3.5rem] text-lg font-bold ${busy ? theme.mutedText : theme.accentText}`} role="status">
        {phase === 'intro' ? (toddler ? 'Ready to play peek-a-boo?' : 'Can you follow the hidden vehicle?') : message}
      </p>

      <div className="mt-auto pt-2">
        {phase === 'intro' && (
          <button
            type="button"
            onClick={() => startRound(1)}
            className={`px-8 py-3 rounded-full font-bold text-white text-xl shadow-lg active:scale-95 ${theme.button}`}
          >
            ▶ Play
          </button>
        )}
        {!toddler && phase === 'found' && (
          <button
            type="button"
            onClick={() => startRound(level + 1)}
            className={`px-8 py-3 rounded-full font-bold text-white text-xl shadow-lg active:scale-95 ${theme.button}`}
          >
            Next level ➡️
          </button>
        )}
        {!toddler && phase === 'missed' && (
          <button
            type="button"
            onClick={() => startRound(1)}
            className={`px-8 py-3 rounded-full font-bold text-white text-xl shadow-lg active:scale-95 ${theme.button}`}
          >
            🔄 Try again
          </button>
        )}
      </div>
    </Card>
  );
};

export default memo(HideSeekGame);
