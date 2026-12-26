import { C } from './constants.js?v=64';
// Day number in the user's local calendar; the day rolls over at 4am.
export function dayNum(date = new Date()) {
  const d = new Date(date.getTime() - C.ROLLOVER_HOUR * 3600e3);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}
export const weekday = n => (new Date(n * 864e5).getUTCDay() + 6) % 7; // 0 = Monday
export const weekStart = n => n - weekday(n);
export const isoDay = n => new Date(n * 864e5).toISOString().slice(0, 10);
