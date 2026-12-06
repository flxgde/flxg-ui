import { isDevMode } from '@angular/core';

/** An invalid tag (`de_DE`) makes every `Intl` constructor throw; fall back to the browser locale. */
export function validLocale(locale: string | undefined): string | undefined {
  if (locale === undefined) return undefined;
  try {
    Intl.getCanonicalLocales(locale);
    return locale;
  } catch {
    if (isDevMode()) {
      console.warn(
        `[fx-config] Invalid locale "${locale}" (BCP 47 tag expected, e.g. "de-DE"); using the browser locale.`,
      );
    }
    return undefined;
  }
}
