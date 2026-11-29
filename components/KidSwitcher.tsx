import React from 'react';
import { THEMES } from '../config/themes';
import type { KidStatus } from '../utils/dates';

interface Props {
  statuses: KidStatus[];
  activeId: string;
  /** The kid the page picks automatically (next birthday). */
  autoId: string;
  /** null = go back to automatic. */
  onSelect: (id: string | null) => void;
}

/** One chip per kid with their sleeps-to-go. The page follows the next birthday; tapping peeks at the other kid. */
const KidSwitcher: React.FC<Props> = ({ statuses, activeId, autoId, onSelect }) => (
  <nav className="pointer-events-auto flex flex-wrap justify-center gap-2" aria-label="Choose birthday kid">
    {statuses.map((s) => {
      const theme = THEMES[s.kid.theme];
      const active = s.kid.id === activeId;
      return (
        <button
          key={s.kid.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(s.kid.id === autoId ? null : s.kid.id)}
          className={`flex items-center gap-2 rounded-full pl-2 pr-3 py-1.5 font-semibold shadow-md border-2 transition-all active:scale-95 ${
            active ? `${theme.chipActive} scale-105` : 'bg-white/80 border-white text-gray-600 hover:bg-white'
          }`}
        >
          <span className="text-2xl leading-none">{theme.heroEmoji}</span>
          <span className="flex flex-col items-start leading-tight">
            <span className="text-base">{s.kid.name}</span>
            <span className="text-xs opacity-90">
              {s.isBirthdayToday ? 'Birthday! 🎉' : `${s.sleeps} ${s.sleeps === 1 ? 'sleep' : 'sleeps'}`}
            </span>
          </span>
          {s.kid.id === autoId && !s.isBirthdayToday && (
            <span className="rounded-full bg-amber-300 text-amber-900 text-[10px] font-bold uppercase px-2 py-0.5">
              Next
            </span>
          )}
        </button>
      );
    })}
  </nav>
);

export default KidSwitcher;
