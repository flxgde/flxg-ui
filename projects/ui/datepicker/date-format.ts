import { FxDateToken } from './date-pattern';
import { daysInMonth } from './date-utils';

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/** Formats a date with tokens from `resolveDatePattern()`. Years are always 4 digits. */
export function formatDate(date: Date, tokens: readonly FxDateToken[]): string {
  return tokens
    .map((token) => {
      switch (token.type) {
        case 'literal':
          return token.text;
        case 'year':
          return pad(date.getFullYear(), 4);
        case 'day':
          return token.pad ? pad(date.getDate()) : String(date.getDate());
        case 'month':
          return token.pad ? pad(date.getMonth() + 1) : String(date.getMonth() + 1);
        case 'hour':
          return pad(date.getHours());
        case 'minute':
          return pad(date.getMinutes());
      }
    })
    .join('');
}

/** Removes the pattern's own leading / trailing literal (`hu-HU`: `2024. 03. 15.`, `bg-BG`: `15.03.2024 г.`). */
function stripLiterals(text: string, tokens: readonly FxDateToken[]): string {
  const first = tokens[0];
  const last = tokens[tokens.length - 1];
  const prefix = first?.type === 'literal' ? first.text.trim() : '';
  const suffix = last?.type === 'literal' ? last.text.trim() : '';
  if (prefix && text.startsWith(prefix)) text = text.slice(prefix.length).trim();
  if (suffix && text.endsWith(suffix)) text = text.slice(0, -suffix.length).trim();
  return text;
}

/**
 * Parses typed text with the token order. Day, month, hour and minute take 1 or 2 digits, a year 2 digits
 * (read as 20xx) or 4; any non-digit sequence separates the numbers (surrounding whitespace and the pattern's own
 * leading / trailing literal are ignored, other leading or trailing separators are rejected). Returns `null` for impossible dates.
 */
export function parseDate(text: string, tokens: readonly FxDateToken[]): Date | null {
  text = stripLiterals(text.trim(), tokens);
  if (/\p{L}/u.test(text) || !/^\d(.*\d)?$/s.test(text)) {
    return null;
  }
  const numbers = text.match(/\d+/g) ?? [];
  const fields = tokens.filter((token) => token.type !== 'literal');
  if (numbers.length !== fields.length) {
    return null;
  }
  const value = { day: 1, month: 1, year: 2000, hour: 0, minute: 0 };
  for (let i = 0; i < fields.length; i++) {
    const digits = numbers[i];
    const type = fields[i].type as keyof typeof value;
    const validLength =
      type === 'year' ? digits.length === 2 || digits.length === 4 : digits.length <= 2;
    if (!validLength) {
      return null;
    }
    value[type] = type === 'year' && digits.length === 2 ? 2000 + +digits : +digits;
  }
  const { day, month, year, hour, minute } = value;
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month - 1) ||
    hour > 23 ||
    minute > 59
  ) {
    return null;
  }
  const result = new Date(year, month - 1, day, hour, minute);
  if (year < 100) result.setFullYear(year, month - 1, day); // `Date` maps years 0–99 to 19xx
  // A time inside a DST gap rolls forward; treat it as invalid.
  return result.getHours() === hour && result.getMinutes() === minute ? result : null;
}
