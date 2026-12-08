/**
 * "2026-12-07" (a LocalDate from the server) as a local date.
 * Never new Date("2026-12-07"): that is UTC midnight and can show the day before.
 */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** A local date as "2026-12-07", the format the server reads. */
export function formatDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}