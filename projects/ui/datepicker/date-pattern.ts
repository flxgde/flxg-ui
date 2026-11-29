import { fxDevWarn } from '@flxg/ui';
import { isDevMode } from '@angular/core';

export type FxDateToken =
  | { type: 'day' | 'month' | 'hour' | 'minute'; pad: boolean }
  | { type: 'year' }
  | { type: 'literal'; text: string };

export interface FxDatePatternOptions {
  /** PrimeNG style tokens: `d`, `dd`, `m`, `mm`, `y` / `yy` / `yyyy` (year). Default: the locale's format. */
  dateFormat?: string | null;
  /** Appends the time (24 h, `HH:mm`). */
  showTime?: boolean;
  locale?: string;
}

const TIME_TOKENS: FxDateToken[] = [
  { type: 'literal', text: ' ' },
  { type: 'hour', pad: true },
  { type: 'literal', text: ':' },
  { type: 'minute', pad: true },
];

/** Resolves the tokens used to format and parse dates. */
export function resolveDatePattern(options: FxDatePatternOptions = {}): FxDateToken[] {
  const tokens = options.dateFormat
    ? parseDateFormat(options.dateFormat)
    : localePattern(options.locale, options.showTime ?? false);
  return options.dateFormat && options.showTime ? [...tokens, ...TIME_TOKENS] : tokens;
}

function parseDateFormat(format: string): FxDateToken[] {
  const tokens: FxDateToken[] = [];
  const pushLiteral = (text: string) => {
    const last = tokens[tokens.length - 1];
    if (last?.type === 'literal') {
      last.text += text;
    } else {
      tokens.push({ type: 'literal', text });
    }
  };
  for (let i = 0; i < format.length;) {
    const rest = format.slice(i);
    const match = /^(dd?|mm?|yyyy|yy?)/.exec(rest);
    if (match) {
      const token = match[1];
      tokens.push(
        token[0] === 'y'
          ? { type: 'year' }
          : { type: token[0] === 'd' ? 'day' : 'month', pad: token.length === 2 },
      );
      i += token.length;
    } else {
      if (isDevMode() && /[a-zA-Z]/.test(rest[0])) {
        fxDevWarn('datepicker', `Unsupported dateFormat token "${rest[0]}" in "${format}".`);
      }
      pushLiteral(rest[0]);
      i++;
    }
  }
  return tokens;
}

function localePattern(locale: string | undefined, showTime: boolean): FxDateToken[] {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(showTime ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' as const } : {}),
  };
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat(locale, options);
  } catch {
    formatter = new Intl.DateTimeFormat(undefined, options); // invalid locale tag
  }
  const tokens: FxDateToken[] = [];
  for (const part of formatter.formatToParts(new Date(2000, 0, 1, 0, 0))) {
    switch (part.type) {
      case 'day':
      case 'month':
      case 'hour':
      case 'minute':
        tokens.push({ type: part.type, pad: true });
        break;
      case 'year':
        tokens.push({ type: 'year' });
        break;
      case 'literal':
        tokens.push({ type: 'literal', text: part.value });
        break;
    }
  }
  return tokens;
}
