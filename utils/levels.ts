/** Stars needed to reach each level (index = level). Matches the 10 level titles in each theme. */
export const LEVEL_STARS = [0, 25, 75, 150, 250, 400, 600, 850, 1150, 1500];

export interface LevelInfo {
  level: number;
  /** 0..1 progress toward the next level (1 at max level). */
  progress: number;
  starsToNext: number;
  isMax: boolean;
}

export function getLevel(stars: number): LevelInfo {
  let level = 0;
  while (level + 1 < LEVEL_STARS.length && stars >= LEVEL_STARS[level + 1]) level++;

  const isMax = level === LEVEL_STARS.length - 1;
  if (isMax) return { level, progress: 1, starsToNext: 0, isMax };

  const floor = LEVEL_STARS[level];
  const ceil = LEVEL_STARS[level + 1];
  return { level, progress: (stars - floor) / (ceil - floor), starsToNext: ceil - stars, isMax };
}
