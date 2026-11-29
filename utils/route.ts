import type { Kid } from '../config/kids';

/**
 * Which kid the address asks for: `/nanu`, `/boochi` (also `#nanu`), case-insensitive.
 * Returns null for the home page or any other address, which follows the next birthday.
 */
export function kidFromUrl(kids: Kid[]): string | null {
  try {
    const parts = [...window.location.pathname.split('/'), window.location.hash.replace(/^#\/?/, '')]
      .map((part) => decodeURIComponent(part).trim().toLowerCase())
      .filter(Boolean);
    return kids.find((kid) => parts.includes(kid.id))?.id ?? null;
  } catch {
    return null;
  }
}
