import React, { memo, useMemo } from 'react';

/** Softly drifting themed emoji behind everything (clouds & rockets, or sparkles & butterflies). */
const BackgroundDecor: React.FC<{ emojis: string[] }> = ({ emojis }) => {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        emoji: emojis[i % emojis.length],
        // Spread out deterministically so nothing jumps around between renders.
        left: (i * 37 + 7) % 96,
        top: (i * 53 + 11) % 94,
        size: 18 + ((i * 7) % 4) * 8,
        delay: (i * 1.3) % 6,
        duration: 6 + (i % 5) * 2,
      })),
    [emojis],
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {items.map((item, i) => (
        <span
          key={i}
          className="absolute decor-drift opacity-40 select-none"
          style={{
            left: `${item.left}%`,
            top: `${item.top}%`,
            fontSize: item.size,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
};

export default memo(BackgroundDecor);
