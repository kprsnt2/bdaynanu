import React, { useEffect, useRef, useState } from 'react';
import { BIRTHDAY_STICKER, Sticker, Theme } from '../config/themes';
import type { KidProgress, UpdateProgress } from '../hooks/useKidProgress';
import { fireConfetti } from '../utils/confetti';
import { addDays, dateKey } from '../utils/dates';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';
import Card from './Card';

interface Props {
  theme: Theme;
  progress: KidProgress;
  update: UpdateProgress;
  now: Date;
  isBirthday: boolean;
}

interface Reveal {
  sticker: Sticker;
  stars: number;
  isNew: boolean;
  streak: number;
}

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** One surprise box per day → a sticker for the sticker book, stars, and a daily streak. */
const DailySurprise: React.FC<Props> = ({ theme, progress, update, now, isBirthday }) => {
  const [phase, setPhase] = useState<'idle' | 'shaking' | 'revealed'>('idle');
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const todayKey = dateKey(now);
  const yesterdayKey = dateKey(addDays(now, -1));
  const openedToday = progress.lastDailyKey === todayKey;
  const liveStreak = openedToday || progress.lastDailyKey === yesterdayKey ? progress.streak : 0;

  const tomorrow = addDays(now, 1).getTime();
  const msLeft = Math.max(0, tomorrow - now.getTime());
  const hoursLeft = Math.floor(msLeft / 3_600_000);
  const minsLeft = Math.floor((msLeft % 3_600_000) / 60_000);

  const allStickers = [...theme.stickers, BIRTHDAY_STICKER];
  const collected = allStickers.filter((s) => progress.stickers.includes(s.id)).length;

  const open = () => {
    if (openedToday || phase !== 'idle') return;
    setPhase('shaking');
    sfx.shake();

    timer.current = window.setTimeout(() => {
      const owned = new Set(progress.stickers);
      const pool =
        isBirthday && !owned.has(BIRTHDAY_STICKER.id)
          ? [BIRTHDAY_STICKER]
          : theme.stickers.filter((s) => !owned.has(s.id));
      const isNew = pool.length > 0;
      const sticker = pick(isNew ? pool : theme.stickers);
      const streak = progress.lastDailyKey === yesterdayKey ? progress.streak + 1 : 1;
      // 10 for the box, +2 per streak day (up to +10), +5 for a duplicate once the book is full.
      const stars = 10 + Math.min(streak - 1, 5) * 2 + (isNew ? 0 : 5);

      update((p) => ({
        ...p,
        stars: p.stars + stars,
        stickers: isNew && !p.stickers.includes(sticker.id) ? [...p.stickers, sticker.id] : p.stickers,
        lastDailyKey: todayKey,
        streak,
      }));
      setReveal({ sticker, stars, isNew, streak });
      setPhase('revealed');
      sfx.chime();
      say(isNew ? `You got a ${sticker.name}!` : `Another ${sticker.name}! Bonus stars!`);
      fireConfetti({ colors: theme.confettiColors, count: 100 });
    }, 1000);
  };

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>🎁 Daily Surprise</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>Open one box every day to fill your sticker book!</p>
      <p className="mt-2 text-lg font-bold text-orange-500">
        {liveStreak > 0 ? `🔥 ${liveStreak}-day streak!` : '🔥 Start a streak today!'}
      </p>

      <div className="min-h-[11rem] flex flex-col items-center justify-center my-2">
        {phase === 'revealed' && reveal ? (
          <div>
            <div className="text-8xl sticker-reveal">{reveal.sticker.emoji}</div>
            <p className={`mt-2 text-xl font-bold ${theme.heading}`}>
              {reveal.isNew ? `New sticker: ${reveal.sticker.name}!` : `A double ${reveal.sticker.name}! Bonus stars!`}
            </p>
            <p className="text-lg font-bold text-amber-500">+{reveal.stars} ⭐</p>
          </div>
        ) : openedToday ? (
          <div>
            <div className="text-7xl opacity-60">📦</div>
            <p className={`mt-2 font-semibold ${theme.mutedText}`}>
              All opened! Next surprise in {hoursLeft}h {minsLeft}m 🌙
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={open}
            disabled={phase !== 'idle'}
            className="group focus:outline-none"
            aria-label="Open today's surprise box"
          >
            <span className={`block text-8xl select-none ${phase === 'shaking' ? 'shake-anim' : 'wiggle'}`}>
              <span className="inline-block transition-transform duration-300 group-hover:scale-110">🎁</span>
            </span>
            <span className={`block mt-2 text-lg font-bold animate-pulse ${theme.accentText}`}>
              {phase === 'shaking' ? 'Opening…' : isBirthday ? 'Tap for a BIRTHDAY surprise!' : 'Tap to open!'}
            </span>
          </button>
        )}
      </div>

      <div className={`mt-auto rounded-2xl border-2 p-3 ${theme.softPanel}`}>
        <div className={`flex justify-between text-sm font-bold ${theme.heading}`}>
          <span>📒 Sticker Book</span>
          <span>
            {collected}/{allStickers.length}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5 mt-2">
          {allStickers.map((s) => {
            const has = progress.stickers.includes(s.id);
            const special = s.id === BIRTHDAY_STICKER.id;
            return (
              <div
                key={s.id}
                title={has ? s.name : special ? 'Only on the birthday!' : 'Not found yet'}
                className={`aspect-square rounded-xl flex items-center justify-center text-2xl sm:text-3xl ${
                  has ? 'bg-white shadow-sm' : 'bg-black/5'
                } ${special ? 'ring-2 ring-amber-300' : ''}`}
              >
                {has ? s.emoji : <span className="text-base opacity-30">{special ? '🔒' : '❔'}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

export default DailySurprise;
