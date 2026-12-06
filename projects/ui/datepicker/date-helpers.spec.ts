import { calendarDays } from './calendar-days';
import { formatDate, parseDate } from './date-format';
import { resolveDatePattern } from './date-pattern';
import { addDays, addMonths } from './date-utils';
import { localeFirstDayOfWeek, resolveFirstDayOfWeek } from './week-start';

describe('date format and parse', () => {
  const date = new Date(2026, 0, 31);

  it.each([
    ['de-DE', undefined, '31.01.2026'],
    ['en-US', undefined, '01/31/2026'],
    ['en-US', 'dd.mm.yy', '31.01.2026'],
    ['en-US', 'dd.mm.yyyy', '31.01.2026'],
    ['en-US', 'mm/dd/yy', '01/31/2026'],
    ['en-US', 'd.m.y', '31.1.2026'],
  ])('round trips %s with format %s', (locale, dateFormat, expected) => {
    const tokens = resolveDatePattern({ locale, dateFormat });
    expect(formatDate(date, tokens)).toBe(expected);
    expect(parseDate(expected, tokens)).toEqual(date);
  });

  it('round trips the time', () => {
    const withTime = new Date(2026, 0, 31, 14, 5);
    for (const options of [{ locale: 'de-DE' }, { locale: 'en-US' }, { dateFormat: 'dd.mm.yy' }]) {
      const tokens = resolveDatePattern({ ...options, showTime: true });
      expect(parseDate(formatDate(withTime, tokens), tokens)).toEqual(withTime);
    }
  });

  it('judges a time against the typed year, not against the year 2000', () => {
    // 26 Mar 2024 02:30 exists in Europe/Berlin; 26 Mar 2000 02:30 was inside the DST gap.
    const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } })
      .process.env;
    const zone = env['TZ'];
    env['TZ'] = 'Europe/Berlin';
    try {
      const tokens = resolveDatePattern({ locale: 'de-DE', showTime: true });
      expect(parseDate('26.03.2024 02:30', tokens)).toEqual(new Date(2024, 2, 26, 2, 30));
      expect(parseDate('31.03.2024 02:30', tokens)).toBeNull(); // really in the gap
    } finally {
      if (zone === undefined) delete env['TZ'];
      else env['TZ'] = zone;
    }
  });

  it('parses locale formats with a literal prefix or suffix', () => {
    const hu = resolveDatePattern({ locale: 'hu-HU' });
    expect(parseDate(formatDate(new Date(2024, 2, 15), hu), hu)).toEqual(new Date(2024, 2, 15));
    expect(parseDate('2024. 03. 16.', hu)).toEqual(new Date(2024, 2, 16));
    const bg = resolveDatePattern({ locale: 'bg-BG' });
    expect(parseDate(formatDate(new Date(2024, 2, 15), bg), bg)).toEqual(new Date(2024, 2, 15));
    expect(parseDate('16.03.2024', bg)).toEqual(new Date(2024, 2, 16));
  });

  it('is lenient about digits and separators', () => {
    const tokens = resolveDatePattern({ locale: 'de-DE' });
    expect(parseDate('1.2.26', tokens)).toEqual(new Date(2026, 1, 1));
    expect(parseDate('01-02-2026', tokens)).toEqual(new Date(2026, 1, 1));
    expect(parseDate(' 1.2.2026 ', tokens)).toEqual(new Date(2026, 1, 1));
  });

  it('rejects impossible and malformed dates', () => {
    const tokens = resolveDatePattern({ locale: 'de-DE' });
    for (const text of [
      '31.02.2026',
      '29.02.2025',
      '00.01.2026',
      '01.13.2026',
      '1.1.202',
      'abc',
      '1.1',
      '',
      '-1.1.2026',
      '.1.1.2026.',
    ]) {
      expect(parseDate(text, tokens)).toBeNull();
    }
    expect(parseDate('29.02.2028', tokens)).toEqual(new Date(2028, 1, 29));
  });
});

describe('date helpers', () => {
  it('addMonths clamps to the end of the month', () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
    expect(addMonths(new Date(2028, 0, 31), 1)).toEqual(new Date(2028, 1, 29));
    expect(addMonths(new Date(2026, 2, 31), -1)).toEqual(new Date(2026, 1, 28));
    expect(addMonths(new Date(2026, 11, 15), 1)).toEqual(new Date(2027, 0, 15));
  });

  it('builds a month matrix that starts on the configured weekday', () => {
    // 1 Jan 2026 is a Thursday
    const monday = calendarDays(2026, 0, 1);
    expect(monday).toHaveLength(6);
    expect(monday.every((week) => week.length === 7)).toBe(true);
    expect(monday[0][0]).toEqual(new Date(2025, 11, 29));
    expect(monday[0][3]).toEqual(new Date(2026, 0, 1));
    expect(calendarDays(2026, 0, 0)[0][0]).toEqual(new Date(2025, 11, 28));
    expect(calendarDays(2026, 0, 4)[0][0]).toEqual(new Date(2026, 0, 1));
  });
});

describe('week start', () => {
  it('comes from the locale', () => {
    expect(localeFirstDayOfWeek('de-DE')).toBe(1);
    expect(localeFirstDayOfWeek('en-US')).toBe(0);
  });

  it('prefers the input, then the config, then the locale', () => {
    expect(resolveFirstDayOfWeek(6, 2, 'de-DE')).toBe(6);
    expect(resolveFirstDayOfWeek(null, 2, 'de-DE')).toBe(2);
    expect(resolveFirstDayOfWeek(undefined, undefined, 'de-DE')).toBe(1);
  });

  it('never returns a time that does not exist on that day', () => {
    const tokens = resolveDatePattern({ locale: 'de-DE', showTime: true });
    for (let hour = 0; hour < 24; hour++) {
      const parsed = parseDate(`29.03.2026 ${hour}:30`, tokens);
      expect(parsed === null || parsed.getHours() === hour).toBe(true);
    }
  });

  it('keeps midnight and consecutive days across DST changes', () => {
    for (const [year, month, day] of [
      [2026, 2, 28],
      [2026, 9, 24],
    ]) {
      let date = new Date(year, month, day);
      for (let i = 1; i <= 4; i++) {
        date = addDays(date, 1);
        expect(date.getHours()).toBe(0);
        expect(date.getDate()).toBe(day + i <= 31 ? day + i : day + i - 31);
      }
      const next = addMonths(new Date(year, month - 1, day), 1);
      expect([next.getHours(), next.getDate()]).toEqual([0, day]);
    }
    const days = calendarDays(2026, 2, 1).flat();
    days.forEach((d, i) => {
      expect(d.getHours()).toBe(0);
      expect(d.getTime()).toBe(
        new Date(days[0].getFullYear(), days[0].getMonth(), days[0].getDate() + i).getTime(),
      );
    });
  });
});
