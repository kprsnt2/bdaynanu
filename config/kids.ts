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
  /**
   * How the racing and hide-and-find games play. 'toddler': gentle and slow, no losing, no shuffling.
   * 'big kid': speeds up, 3 lives, shuffling that gets harder every level.
   */
  playLevel: 'toddler' | 'big kid';
  /** The secret treasure chest: locked until the birthday, then it opens with fireworks to show this letter. */
  surprise: {
    /** {name} and {age} are filled in automatically, so the letter stays right every year. */
    message: string;
    from: string;
    /** Optional photo: put the file in a `public/` folder and write e.g. '/photos/boochi.jpg'. */
    photo?: string;
    /**
     * Optional recorded voice message, played when the letter appears (instead of the
     * computer voice). Put the file in `public/voices/` and write e.g. '/voices/boochi.m4a'.
     */
    voice?: string;
  };
}

/**
 * The page always shows whichever kid's birthday is coming up next,
 * stays on the birthday kid for the whole day, then switches automatically.
 */
export const KIDS: Kid[] = [
  {
    id: 'boochi',
    name: 'Boochi',
    title: 'Cute Boochi',
    theme: 'girl',
    birthMonth: 12,
    birthDay: 22,
    birthYear: 2023,
    loves: 'fire trucks, choo-choo trains, and soft cuddly toys like teddy bears and bunnies',
    memoryPairs: 3,
    playLevel: 'toddler',
    surprise: {
      message:
        'Happy birthday, our little sunshine! 🌞 You are {age} today! 🎉\n\n' +
        'You fill our home with giggles, big cuddles and choo-choo trains. ' +
        'Thank you for being the sweetest, cuddliest girl in the whole wide world.\n\n' +
        'We love you to the moon and back — and all the way around again! 🚂💖',
      from: 'Amma & Nanna',
    },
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
    playLevel: 'big kid',
    surprise: {
      message:
        'Happy birthday, champion! 🏆 You are {age} today! 🎉\n\n' +
        'You are brave, kind, clever and super fast — just like your favourite racing cars and bullet trains. ' +
        'Every day with you is an adventure.\n\n' +
        'Keep dreaming big, keep zooming ahead, and never forget how much we love you! 🏎️💙',
      from: 'Amma & Nanna',
    },
  },
];
