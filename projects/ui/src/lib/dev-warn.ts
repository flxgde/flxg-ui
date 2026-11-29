import { isDevMode } from '@angular/core';

/** Warns `[fx-<scope>] <message>` in dev mode only. Building block, not part of the documented API. */
export function fxDevWarn(scope: string, message: string): void {
  if (isDevMode()) console.warn(`[fx-${scope}] ${message}`);
}
