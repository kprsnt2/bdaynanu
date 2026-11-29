import React, { memo, useEffect, useRef, useState } from 'react';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';

interface Props {
  colors: string[];
  /** Emoji drawn on the rare golden bonus balloon. */
  bonusEmoji: string;
  onPop: (points: number) => void;
}

interface Balloon {
  id: number;
  color: string;
  left: number;
  duration: number;
  size: number;
  bonus: boolean;
  popping: boolean;
}

interface ScorePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  bonus: boolean;
}

const MAX_BALLOONS = 18;
const BONUS_CHANCE = 0.08;
const GOLD = '#FBBF24';

let nextId = 0;

const Balloons: React.FC<Props> = ({ colors, bonusEmoji, onPop }) => {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [popups, setPopups] = useState<ScorePopup[]>([]);
  const colorsRef = useRef(colors);
  colorsRef.current = colors;
  const popped = useRef(new Set<number>());
  const timers = useRef(new Set<number>());

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  };

  useEffect(() => {
    const spawn = () => {
      const palette = colorsRef.current;
      const bonus = Math.random() < BONUS_CHANCE;
      const balloon: Balloon = {
        id: nextId++,
        color: bonus ? GOLD : palette[Math.floor(Math.random() * palette.length)],
        left: 3 + Math.random() * 88,
        duration: 7 + Math.random() * 5,
        size: 0.8 + Math.random() * 0.5,
        bonus,
        popping: false,
      };
      setBalloons((prev) => (prev.length >= MAX_BALLOONS ? prev : [...prev, balloon]));
      later(() => setBalloons((prev) => prev.filter((b) => b.id !== balloon.id)), balloon.duration * 1000 + 200);
    };

    for (let i = 0; i < 4; i++) later(spawn, i * 350);
    const interval = window.setInterval(spawn, 900);
    const pending = timers.current;
    return () => {
      window.clearInterval(interval);
      pending.forEach((t) => window.clearTimeout(t));
      pending.clear();
    };
  }, []);

  const pop = (balloon: Balloon, e: React.PointerEvent) => {
    if (popped.current.has(balloon.id)) return;
    popped.current.add(balloon.id);

    const points = balloon.bonus ? 5 : 1;
    if (balloon.bonus) {
      sfx.bonus();
      fireConfetti({
        colors: [GOLD, '#FDE68A', '#F59E0B', '#FFFFFF'],
        count: 45,
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      });
    } else {
      sfx.pop();
    }
    onPop(points);

    setBalloons((prev) => prev.map((b) => (b.id === balloon.id ? { ...b, popping: true } : b)));
    later(() => {
      setBalloons((prev) => prev.filter((b) => b.id !== balloon.id));
      popped.current.delete(balloon.id);
    }, 200);

    const popup: ScorePopup = {
      id: nextId++,
      x: e.clientX,
      y: e.clientY,
      text: `+${points} ⭐`,
      bonus: balloon.bonus,
    };
    setPopups((prev) => [...prev, popup]);
    later(() => setPopups((prev) => prev.filter((p) => p.id !== popup.id)), 900);
  };

  return (
    <>
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {balloons.map((b) => (
          <div
            key={b.id}
            className="absolute balloon-float"
            style={{ left: `${b.left}%`, top: '100%', animationDuration: `${b.duration}s` }}
          >
            <div className="balloon-sway" style={{ animationDelay: `${-(b.id % 5) * 0.6}s` }}>
              <button
                type="button"
                tabIndex={-1}
                onPointerDown={(e) => pop(b, e)}
                className={`pointer-events-auto block cursor-pointer touch-manipulation ${
                  b.popping ? 'pop-animation' : ''
                } ${b.bonus ? 'golden-glow' : ''}`}
                style={{ width: 60 * b.size, height: 86 * b.size }}
              >
                <svg viewBox="0 0 60 86" width="100%" height="100%" style={{ filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.2))' }}>
                  <path
                    d="M30 0C13.43 0 0 13.43 0 30C0 46.57 30 75 30 75C30 75 60 46.57 60 30C60 13.43 46.57 0 30 0Z"
                    fill={b.color}
                  />
                  <ellipse cx="18" cy="18" rx="6" ry="10" fill="white" fillOpacity="0.35" transform="rotate(-30 18 18)" />
                  <path d="M26.5 74 L33.5 74 L30 79 Z" fill={b.color} />
                  <path d="M30 79 Q26 82 30 86" stroke="#888" strokeWidth="1.5" fill="none" />
                  {b.bonus && (
                    <text x="30" y="34" textAnchor="middle" dominantBaseline="middle" fontSize="24">
                      {bonusEmoji}
                    </text>
                  )}
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed inset-0 pointer-events-none z-40" aria-hidden="true">
        {popups.map((p) => (
          <span
            key={p.id}
            className={`absolute score-float font-bold drop-shadow ${
              p.bonus ? 'text-3xl text-amber-500' : 'text-xl text-white'
            }`}
            style={{ left: p.x, top: p.y - 20, WebkitTextStroke: p.bonus ? undefined : '1px rgba(0,0,0,0.35)' }}
          >
            {p.text}
          </span>
        ))}
      </div>
    </>
  );
};

export default memo(Balloons);
