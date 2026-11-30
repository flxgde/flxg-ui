import { injectFxConfig } from '@flxgde/ui';

interface WeekInfoLocale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}

/**
 * First day of the week of a locale, `0` = Sunday … `6` = Saturday (PrimeNG numbering).
 * Falls back to Monday when `Intl` has no week info (older Firefox).
 */
export function localeFirstDayOfWeek(locale?: string): number {
  try {
    const tag = locale ?? new Intl.DateTimeFormat().resolvedOptions().locale;
    const info = new Intl.Locale(tag) as unknown as WeekInfoLocale;
    const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    if (typeof firstDay === 'number') {
      return firstDay % 7; // ISO: 7 = Sunday
    }
  } catch {
    // invalid locale tag: use the fallback
  }
  return 1;
}

/** Input override, then `FxConfig.firstDayOfWeek`, then the locale. */
export function resolveFirstDayOfWeek(
  override: number | null | undefined,
  configured: number | null | undefined,
  locale?: string,
): number {
  return override ?? configured ?? localeFirstDayOfWeek(locale);
}

/** Resolves the first day of the week from the global config; call in an injection context. */
export function injectFirstDayOfWeek(override?: () => number | null | undefined): () => number {
  const config = injectFxConfig();
  return () => resolveFirstDayOfWeek(override?.(), config.firstDayOfWeek, config.locale);
}
