/**
 * The 6×7 matrix of days shown for a month (`month` is 0-based), starting on `firstDayOfWeek`
 * (`0` = Sunday … `6` = Saturday). Includes the neighbouring months' days at both ends.
 */
export function calendarDays(year: number, month: number, firstDayOfWeek: number): Date[][] {
  const offset = (new Date(year, month, 1).getDay() - firstDayOfWeek + 7) % 7;
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => new Date(year, month, 1 - offset + week * 7 + day)),
  );
}
