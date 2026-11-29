export type ThemeName = 'boy' | 'girl';

export interface Kid {
  /** Stable id. It is also the save-game key, so don't change it once kids have started playing. */
  id: string;
  /** Short name used in sentences ("Happy birthday, Nanu!"). */
  name: string;
  /** Big name shown in the page header. */
  title: string;
  theme: ThemeName;
  /** 1 = January … 12 = December */
  birthMonth: number;
  birthDay: number;
  /** Leave out to hide the "Turning N" age. */
  birthYear?: number;
  /** Fed to the AI story + mystery gift so they match what the kid is into. */
  loves: string;
  /** Memory Match size: 3 pairs suits toddlers, 6 pairs for bigger kids. */
  memoryPairs: number;
}

/**
 * The page always shows whichever kid's birthday is coming up next,
 * stays on the birthday kid for the whole day, then switches automatically.
 */
export const KIDS: Kid[] = [
  {
    id: 'boochi',
    name: 'Boochi',
    title: 'Princess Boochi',
    theme: 'girl',
    birthMonth: 12,
    birthDay: 22,
    birthYear: 2023,
    loves: 'fire trucks, choo-choo trains, and soft cuddly toys like teddy bears and bunnies',
    memoryPairs: 3,
  },
  {
    id: 'nanu',
    name: 'Nanu',
    title: 'Cute Nanu',
    theme: 'boy',
    birthMonth: 3,
    birthDay: 25,
    birthYear: 2019,
    loves: 'cars, racing cars, trains, bullet trains and fire trucks',
    memoryPairs: 6,
  },
];
