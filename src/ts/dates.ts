// Everything that depends on "today" is computed in the browser, so nothing needs a yearly edit.
export const BIRTH_DATE = "2004-01-08";
/** Experience counts from 2019 (the first freelance entry of the timeline); the number of years updates itself. */
export const EXPERIENCE_START = "2019-01-01";

/** Whole years between an ISO date (YYYY-MM-DD) and `now`. */
export function yearsSince(iso: string, now: Date = new Date()): number {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  let years = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) years--;
  return Math.max(0, years);
}

export const currentYear = (now: Date = new Date()): number => now.getFullYear();
