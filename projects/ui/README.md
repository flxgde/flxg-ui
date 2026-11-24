# @flxg/ui

Lightweight, signal-only Angular components built on Angular CDK and Tailwind CSS 4.

- Angular 21 / 22, standalone, OnPush, zoneless-ready
- Only peer dependency besides Angular: `@angular/cdk`
- Every component is its own entry point (`@flxg/ui/button`, `@flxg/ui/checkbox`, …)
- Fully themeable through CSS custom properties (`--fx-*`), dark mode included
- Form controls support `[(value)]`, `ngModel`, reactive forms and the Signal Forms contract

## Install

```bash
npm i @flxg/ui @angular/cdk
```

`styles.css`:

```css
@import 'tailwindcss';
@import '@flxg/ui/theme.css';
@source '../node_modules/@flxg/ui';
```

## Use

```ts
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';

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

## License

MIT
