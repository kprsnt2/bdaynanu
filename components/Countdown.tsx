import React from 'react';
import type { Theme } from '../config/themes';
import { TimeLeft } from '../types';

interface CountdownProps {
  targetDate: Date;
  now: Date;
  sleeps: number;
  theme: Theme;
}

const timeLeft = (target: Date, now: Date): TimeLeft => {
  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const hypeMessage = (sleeps: number): string => {
  if (sleeps <= 1) return 'TOMORROW IS THE BIG DAY!!! 🎉';
  if (sleeps <= 7) return "It's THIS WEEK!!! 🤩";
  if (sleeps <= 14) return 'Only two weeks to go! 🎈';
  if (sleeps <= 31) return 'Less than a month! 🥳';
  if (sleeps <= 100) return 'Getting closer every day! ⭐';
  return 'A long way to go — open your surprise box every day! 🗺️';
};

const Countdown: React.FC<CountdownProps> = ({ targetDate, now, sleeps, theme }) => {
  const t = timeLeft(targetDate, now);

  const units: Array<[number, string]> = [
    [t.days, 'Days'],
    [t.hours, 'Hours'],
    [t.minutes, 'Mins'],
    [t.seconds, 'Secs'],
  ];

  return (
    <div className="text-center">
      <h2 className={`text-2xl sm:text-3xl font-bold uppercase tracking-widest ${theme.heading}`}>Time Until Party</h2>

      <div className="flex justify-center gap-2 sm:gap-4 mt-5" role="timer" aria-live="off">
        {units.map(([value, label]) => (
          <div key={label} className="flex flex-col items-center">
            <div
              className={`bg-white rounded-2xl shadow-lg w-[4.25rem] h-[4.75rem] sm:w-28 sm:h-28 flex items-center justify-center border-b-4 ${theme.digitBorder}`}
            >
              <span key={value} className={`tick-pop text-3xl sm:text-5xl font-bold tabular-nums ${theme.digitText}`}>
                {String(value).padStart(2, '0')}
              </span>
            </div>
            <span className={`mt-2 text-xs sm:text-base font-bold uppercase tracking-wider ${theme.mutedText}`}>{label}</span>
          </div>
        ))}
      </div>

      <p className={`mt-5 text-2xl sm:text-3xl font-bold ${theme.accentText}`}>
        🌙 {sleeps} {sleeps === 1 ? 'sleep' : 'sleeps'} to go!
      </p>
      <p className={`mt-1 text-base sm:text-lg font-semibold ${theme.mutedText}`}>{hypeMessage(sleeps)}</p>
    </div>
  );
};

export default Countdown;
