import type { Kid } from '../config/kids';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const startOfDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const addDays = (d: Date, days: number): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

/** Local calendar day as YYYY-MM-DD. */
export const dateKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Whole calendar days from a to b (rounded, so daylight-saving days don't break it). */
export const daysBetween = (a: Date, b: Date): number =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);

export const ordinal = (n: number): string => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
};

export const formatBirthday = (kid: Kid): string => `${MONTHS[kid.birthMonth - 1]} ${ordinal(kid.birthDay)}`;

const birthdayIn = (kid: Kid, year: number): Date => new Date(year, kid.birthMonth - 1, kid.birthDay);

export interface KidStatus {
  kid: Kid;
  /** Midnight at the start of the upcoming birthday (equals today on the birthday itself). */
  nextBirthday: Date;
  isBirthdayToday: boolean;
  /** Nights to go until the birthday (0 on the day). */
  sleeps: number;
  turningAge?: number;
  /** 0..1 — how far through the year between last birthday and the next one. */
  journey: number;
  /** Save-game key: one sticker book / star count per kid per birthday. */
  seasonKey: string;
}

export function getKidStatus(kid: Kid, today: Date): KidStatus {
  const day = startOfDay(today);
  let next = birthdayIn(kid, day.getFullYear());
  if (next.getTime() < day.getTime()) next = birthdayIn(kid, day.getFullYear() + 1);
  const last = birthdayIn(kid, next.getFullYear() - 1);

  const sleeps = daysBetween(day, next);
  const total = daysBetween(last, next);

  return {
    kid,
    nextBirthday: next,
    isBirthdayToday: sleeps === 0,
    sleeps,
    turningAge: kid.birthYear ? next.getFullYear() - kid.birthYear : undefined,
    journey: Math.min(1, Math.max(0, (total - sleeps) / total)),
    seasonKey: `${kid.id}-${next.getFullYear()}`,
  };
}

/** Soonest birthday first. A kid whose birthday is today (0 sleeps) always comes first. */
export const getStatuses = (kids: Kid[], today: Date): KidStatus[] =>
  kids.map((kid) => getKidStatus(kid, today)).sort((a, b) => a.sleeps - b.sleeps);
