import React from 'react';
import type { Theme } from '../config/themes';
import type { KidStatus } from '../utils/dates';

interface Props {
  status: KidStatus;
  theme: Theme;
}

const MILESTONES = [
  { days: 100, emoji: '💯', label: '100 days' },
  { days: 50, emoji: '🌟', label: '50 days' },
  { days: 30, emoji: '📅', label: '1 month' },
  { days: 14, emoji: '🎈', label: '2 weeks' },
  { days: 7, emoji: '🎁', label: '1 week' },
  { days: 1, emoji: '🎂', label: '1 sleep' },
];

/** A track from last birthday to the next one, plus countdown milestone badges. */
const Journey: React.FC<Props> = ({ status, theme }) => {
  const { kid, journey, sleeps, turningAge } = status;
  const pct = Math.round(journey * 100);
  // The ride travels 6% → 82% of the track; the finish line keeps the right end to itself.
  const heroLeft = 6 + journey * 76;
  const nextBadge = MILESTONES.find((m) => sleeps > m.days);
  const goal = turningAge ? `turning ${turningAge}` : 'the big day';

  return (
    <div className="mt-8">
      <div className={`flex justify-between items-end text-sm sm:text-base font-bold ${theme.mutedText}`}>
        <span>
          {theme.journeyName} to {goal}
        </span>
        <span className={`text-lg ${theme.accentText}`}>{pct}%</span>
      </div>

      <div className={`relative mt-2 h-12 rounded-full shadow-inner ${theme.track}`}>
        <div className={`absolute inset-y-0 left-0 rounded-full ${theme.trackFill}`} style={{ width: `${pct}%` }} />
        {theme.trackStyle === 'road' ? (
          <div className="absolute left-4 right-12 top-1/2 border-t-[3px] border-dashed border-white/80" />
        ) : (
          <div className="absolute left-4 right-12 inset-y-0 rail-track" />
        )}
        <span
          className="absolute top-1/2 text-4xl transition-all duration-700"
          style={{ left: `${heroLeft}%`, transform: 'translate(-50%, -55%)' }}
          aria-hidden="true"
        >
          {/* Mirrored so the hero faces the finish line on the right. */}
          <span className="inline-block hero-bounce">
            <span className="inline-block" style={{ transform: 'scaleX(-1)' }}>
              {theme.rideEmoji}
            </span>
          </span>
        </span>
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-3xl" aria-hidden="true">
          {theme.goalEmoji}
        </span>
      </div>
      <p className="sr-only">
        {kid.name} is {pct}% of the way to {goal}.
      </p>

      <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2">
        {MILESTONES.map((m) => {
          const unlocked = sleeps <= m.days;
          return (
            <div
              key={m.days}
              className={`rounded-2xl border-2 py-2 px-1 text-center transition ${
                unlocked ? `${theme.softPanel} shadow` : 'bg-gray-100/70 border-gray-200'
              }`}
              title={unlocked ? `Unlocked: ${m.label} to go!` : `Unlocks at ${m.label} to go`}
            >
              <div className={`text-3xl ${unlocked ? '' : 'grayscale opacity-40'}`}>{unlocked ? m.emoji : '🔒'}</div>
              <div className={`text-[11px] font-bold mt-1 ${unlocked ? theme.heading : 'text-gray-400'}`}>{m.label}</div>
            </div>
          );
        })}
      </div>
      {nextBadge && (
        <p className={`mt-2 text-sm font-semibold ${theme.mutedText}`}>
          Next badge in {sleeps - nextBadge.days} {sleeps - nextBadge.days === 1 ? 'day' : 'days'}! {nextBadge.emoji}
        </p>
      )}
    </div>
  );
};

export default Journey;
