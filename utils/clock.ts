/**
 * The app's clock. Add `?date=2026-12-22` (or `?date=2026-12-21T23:59:50`) to the URL
 * to preview any day — handy for checking the birthday party screen before the big day.
 */
function readOffset(): number {
  try {
    const raw = new URLSearchParams(window.location.search).get('date');
    if (!raw) return 0;
    // A bare date means local midnight; a date-time without a zone is also read as local time.
    const target = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw);
    return Number.isNaN(target.getTime()) ? 0 : target.getTime() - Date.now();
  } catch {
    return 0;
  }
}

const OFFSET = readOffset();

export const isTimeTravel = OFFSET !== 0;

export const getNow = (): Date => new Date(Date.now() + OFFSET);
