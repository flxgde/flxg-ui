import { isDevMode } from '@angular/core';

/** Warns `[fx-<scope>] <message>` in dev mode only. */
export function fxDevWarn(scope: string, message: string): void {
  if (isDevMode()) console.warn(`[fx-${scope}] ${message}`);
}
