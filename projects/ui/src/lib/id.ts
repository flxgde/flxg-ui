import { APP_ID, inject } from '@angular/core';

let nextId = 0;

/**
 * Unique DOM id for the current component instance. Includes the `APP_ID` when an app sets one,
 * so multiple apps on one page do not collide.
 *
 * Deliberately not using the CDK's `_IdGenerator`: it lives in `@angular/cdk/a11y`, which would
 * pull the whole a11y chunk into the initial bundle of every app that renders a form control.
 */
export function injectId(prefix: string): string {
  const appId = inject(APP_ID);
  return `fx-${prefix}-${appId === 'ng' ? '' : appId + '-'}${nextId++}`;
}
