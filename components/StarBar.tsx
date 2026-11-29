import React, { useEffect, useRef, useState } from 'react';
import type { Theme } from '../config/themes';
import { fireConfetti } from '../utils/confetti';
import { getLevel } from '../utils/levels';
import { sfx } from '../utils/sound';

interface Props {
  stars: number;
  theme: Theme;
  /** Changes when switching kids, so a switch never looks like a level-up. */
  seasonKey: string;
  muted: boolean;
  onToggleMute: () => void;
}

/** Star count, level title and progress to the next level — with a level-up celebration. */
const StarBar: React.FC<Props> = ({ stars, theme, seasonKey, muted, onToggleMute }) => {
  const { level, progress, starsToNext, isMax } = getLevel(stars);
  const [levelUpTitle, setLevelUpTitle] = useState<string | null>(null);
  const previous = useRef({ seasonKey, level });

  useEffect(() => {
    const prev = previous.current;
    previous.current = { seasonKey, level };
    if (prev.seasonKey !== seasonKey || level <= prev.level) return;

    setLevelUpTitle(theme.levelTitles[level]);
    sfx.levelUp();
    fireConfetti({ colors: theme.confettiColors, count: 160, y: 0.5 });
    const t = window.setTimeout(() => setLevelUpTitle(null), 3000);
    return () => window.clearTimeout(t);
  }, [level, seasonKey, theme]);

  return (
    <>
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur px-3 py-2 shadow-md border-2 border-white">
          <span className="text-2xl font-bold text-amber-500 tabular-nums" aria-label={`${stars} stars`}>
            ⭐ {stars}
          </span>
          <div className="min-w-[8.5rem]">
            <div className={`text-xs font-bold ${theme.heading}`}>
              Lv {level + 1} · {theme.levelTitles[level]}
            </div>
            <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden mt-1">
              <div className={`h-full rounded-full ${theme.progressFill} transition-all duration-500`} style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">
              {isMax ? 'Top level! 🏆' : `${starsToNext} ⭐ to next level`}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          className="h-11 w-11 rounded-full bg-white/85 shadow-md border-2 border-white text-xl hover:bg-white active:scale-95"
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      {levelUpTitle && (
        <div
          className="fixed left-1/2 top-1/2 z-50 level-up pointer-events-none w-[min(90vw,22rem)] rounded-3xl bg-white/95 px-6 py-6 text-center shadow-2xl border-4 border-amber-300"
          role="status"
        >
          <div className="text-5xl mb-1">🏆</div>
          <div className="text-3xl font-bold text-amber-500">LEVEL UP!</div>
          <div className={`text-xl font-semibold mt-1 ${theme.heading}`}>You're a {levelUpTitle}!</div>
        </div>
      )}
    </>
  );
};

export default StarBar;
