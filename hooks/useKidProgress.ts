import { useCallback, useEffect, useState } from 'react';
import { isTimeTravel } from '../utils/clock';

export interface KidProgress {
  stars: number;
  pops: number;
  /** Sticker ids collected this birthday season. */
  stickers: string[];
  /** YYYY-MM-DD of the last opened daily surprise. */
  lastDailyKey: string | null;
  streak: number;
  bestMemoryMoves: number | null;
  memoryWins: number;
  candlesBlown: boolean;
  /** The secret treasure chest has been opened this birthday. */
  surpriseOpened: boolean;
  bestRace: number | null;
  /** Garage Shuffle: highest level cleared. */
  bestHideLevel: number;
  /** Peek-a-boo / Garage Shuffle: toys found in total. */
  hideFinds: number;
  /** Fire Rescue: most fires put out in one game (big kids). */
  bestFire: number | null;
  /** Fire Rescue: games won (all fires out / survived). */
  fireWins: number;
  /** Colouring book: picture id → region id → colour. */
  coloring: Record<string, Record<string, string>>;
  /** Colouring book: pictures fully coloured (stars already given). */
  coloringDone: string[];
}

const EMPTY: KidProgress = {
  stars: 0,
  pops: 0,
  stickers: [],
  lastDailyKey: null,
  streak: 0,
  bestMemoryMoves: null,
  memoryWins: 0,
  candlesBlown: false,
  surpriseOpened: false,
  bestRace: null,
  bestHideLevel: 0,
  hideFinds: 0,
  bestFire: null,
  fireWins: 0,
  coloring: {},
  coloringDone: [],
};

const STORAGE_PREFIX = 'bday-bash:';

// A `?date=` preview plays with a fresh, unsaved game, so peeking at the birthday
// (e.g. opening the secret chest) never spoils the real day.

function load(key: string): KidProgress {
  if (isTimeTravel) return { ...EMPTY };
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    // Private mode or blocked storage: play on without saving.
  }
  return { ...EMPTY };
}

function save(key: string, progress: KidProgress) {
  if (isTimeTravel) return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(progress));
  } catch {
    // Ignore — progress just won't survive a reload.
  }
}

export type UpdateProgress = (fn: (p: KidProgress) => KidProgress) => void;

/** Saved game for one kid's birthday season (stars, stickers, streak…), kept in this browser. */
export function useKidProgress(key: string): [KidProgress, UpdateProgress] {
  const [state, setState] = useState(() => ({ key, progress: load(key) }));

  // Switched kid (or a new birthday season started): load that save right away.
  let current = state;
  if (state.key !== key) {
    current = { key, progress: load(key) };
    setState(current);
  }

  useEffect(() => {
    save(state.key, state.progress);
  }, [state]);

  const update = useCallback<UpdateProgress>((fn) => {
    setState((s) => ({ key: s.key, progress: fn(s.progress) }));
  }, []);

  return [current.progress, update];
}
