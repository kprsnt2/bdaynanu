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
}

/**
 * The page always shows whichever kid's birthday is coming up next,
 * stays on the birthday kid for the whole day, then switches automatically.
 */
export const KIDS: Kid[] = [
  {
    id: 'boochi',
    name: 'Boochi',
    title: 'Sweet Boochi',
    theme: 'girl',
    birthMonth: 12,
    birthDay: 22,
    // birthYear: 20XX, // ← add Boochi's birth year to show "Turning N" and the right number of candles
    loves: 'unicorns, butterflies, rainbows, fairies and princess castles',
  },
  {
    id: 'nanu',
    name: 'Nanu',
    title: 'Cute Nanu',
    theme: 'boy',
    birthMonth: 3,
    birthDay: 25,
    birthYear: 2019,
    loves: 'cars, trains, trucks, planes and rockets',
  },
];
