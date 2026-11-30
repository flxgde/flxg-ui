# @flxgde/ui

Lightweight, signal-only Angular components built on Angular CDK and Tailwind CSS 4.

- Angular 21 / 22, standalone, OnPush, zoneless-ready
- Only peer dependency besides Angular: `@angular/cdk`
- Every component is its own entry point (`@flxgde/ui/button`, `@flxgde/ui/checkbox`, …)
- `@flxgde/ui/private` is internal (shared building blocks, no stability guarantee) – do not import it
- Fully themeable through CSS custom properties (`--fx-*`), dark mode included
- Form controls support `[(value)]`, `ngModel`, reactive forms and the Signal Forms contract

## Install

```bash
npm i @flxgde/ui @angular/cdk
```

Add the theme to your global stylesheet (Tailwind CSS 4 is required, it generates the component classes):

```css
@import 'tailwindcss';
@import '@flxgde/ui/theme.css';
@import '@flxgde/ui/themes/relief.css'; /* optional preset: relief, soft, sharp */
@source '../node_modules/@flxgde/ui';
@source not '../node_modules/@flxgde/ui/resources';
```

The `@source` paths are relative to the stylesheet (here `src/styles.css`). Dark mode: add the class `dark` or
`data-theme="dark"` to an ancestor such as `<html>`.

`provideFxUi()` is optional and only sets global defaults (`size`, `locale`, `firstDayOfWeek`, `labels`, `toast`):

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideFxUi } from '@flxgde/ui';
import { App } from './app/app';

bootstrapApplication(App, { providers: [provideFxUi({ locale: 'de-DE' })] });
```

## Use

```ts
import { Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';

@Component({
  imports: [FxButton, FxCheckbox],
  template: `
    <fx-checkbox [(value)]="accepted">Accept terms</fx-checkbox>
    <button fxButton [disabled]="!accepted()">Continue</button>
  `,
})
export class Signup {
  accepted = signal(false);
}
```

## Components

Form controls, selection, overlays, table, trees, navigation and layout, display: 42 component entry points, one per
component. The full list with API and examples is in `resources/components/index.md` inside the package, or in the
[repository](https://github.com/flxgde/flxg-ui).

## Theming

```css
:root {
  --fx-primary: oklch(0.6 0.15 155);
  --fx-radius: 0.5rem;
}
.dark {
  /* dark values */
}
```

Overrides work globally, per subtree and per instance (`style="--fx-button-radius: 999px"`).

## Migrating from PrimeNG

```bash
ng g @flxgde/ui:primeng-migration --path src/app
```

Converts imports, templates, providers and the global theme import as far as possible and leaves
`TODO(flxg-migration)` comments (find them with `grep -rn "TODO(flxg-migration)" src`) plus a
`flxg-migration-report.md` for the rest. Re-runs are safe, both libraries can coexist. Mapping and details:
`resources/guides/migration.md`.

## For AI agents

The package ships markdown docs for coding agents, announced in `package.json` under the `flxgde` key (same shape as
Angular's `angular` key): `resources/best-practices.md` (rules for using the library) and `resources/components/`
(one file per component with API, examples and PrimeNG migration notes, start with `index.md`) plus
`resources/guides/` (getting started, theming, forms, automatic PrimeNG migration).

## Compatibility

Angular 21 and 22 (peer dependencies `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`,
`@angular/cdk`). No other runtime dependencies. `@flxgde/ui/private` is internal and has no stability guarantee.

## Links

- Source, issues and docs: https://github.com/flxgde/flxg-ui

## License

MIT, see `LICENSE`.
