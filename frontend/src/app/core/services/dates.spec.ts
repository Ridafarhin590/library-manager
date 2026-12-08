import { formatDay, parseDay } from './dates';

describe('dates', () => {
  it('reads "2026-12-07" as 7 December in local time', () => {
    const day = parseDay('2026-12-07');
    expect(day.getFullYear()).toBe(2026);
    expect(day.getMonth()).toBe(11);
    expect(day.getDate()).toBe(7);
  });

  it('writes a local date back as "2026-12-07"', () => {
    expect(formatDay(new Date(2026, 11, 7))).toBe('2026-12-07');
  });
});