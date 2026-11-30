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

`styles.css`:

```css
@import 'tailwindcss';
@import '@flxgde/ui/theme.css';
@import '@flxgde/ui/themes/relief.css'; /* optional preset: relief, soft, sharp */
@source '../node_modules/@flxgde/ui';
@source not '../node_modules/@flxgde/ui/resources';
```

## Use

```ts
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

## Migrating from PrimeNG

```bash
ng g @flxgde/ui:primeng-migration --path src/app
```

Converts imports, templates, providers and the global theme import as far as possible and leaves
`TODO(flxg-migration)` comments (find them with `grep -rn "TODO(flxg-migration)" src`) plus a
`flxg-migration-report.md` for the rest. Re-runs are safe, both libraries can coexist. Mapping and details:
`resources/guides/migration.md`.

## Components

button · input · checkbox · radio · toggle · tag · badge · spinner · card · panel · toast · dialog · confirm · tooltip · popover · menu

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

## For AI agents

The package ships markdown docs for coding agents, announced in `package.json` under the `flxg` key (same shape as
Angular's `angular` key): `resources/best-practices.md` (rules for using the library) and `resources/components/`
(one file per component with API, examples and PrimeNG migration notes, start with `index.md`) plus
`resources/guides/` (getting started, theming, forms, automatic PrimeNG migration).

## License

MIT
