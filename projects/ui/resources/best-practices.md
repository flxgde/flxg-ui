You are an expert in Angular and in building apps with `@flxgde/ui`, a lightweight, signal-only component library
built on Angular CDK and Tailwind CSS 4. It replaces PrimeNG. Follow these rules when you write code that uses it.

## Setup

- Install `@flxgde/ui` and `@angular/cdk`. The peer range is Angular 21–22; there are no other runtime dependencies.
- Tailwind generates the component classes, so register the package in the global stylesheet:

  ```css
  @import 'tailwindcss';
  @import '@flxgde/ui/theme.css';
  @source '../node_modules/@flxgde/ui';
  @source not '../node_modules/@flxgde/ui/resources';
  ```

  The `@source not` line keeps Tailwind from scanning the markdown docs in this package (their example code would
  otherwise add classes to your CSS).

- `provideFxUi()` is optional. Use it only for global defaults: `size`, `locale`, `firstDayOfWeek`, `labels`
  (built-in texts such as screen reader labels and the confirm buttons) and `toast` (`position`, `life`).
- The router must be provided (`provideRouter`) when you use `@flxgde/ui/breadcrumb`.

## Imports

- Every component is its own secondary entry point. Import from `@flxgde/ui/<name>`, never from the root:
  `import { FxButton } from '@flxgde/ui/button';`.
- The root `@flxgde/ui` only holds shared core pieces, e.g. `provideFxUi`, `injectFxConfig`, `FxConfig`, `FxLabels`,
  `FxFormControl` and shared types such as `FxSeverity`, `FxSize`, `FxPlacement`.
- Standalone components: add the classes to `imports`. Entry points with several declarables (table, tabs, stepper,
  card, panel, dialog, drawer, menu, popover, radio, select, listbox, field, badge) ship a readonly array that holds
  all of them: `imports: [FX_TABS]`. Prefer it over listing every class.
- NgModule-based apps import the matching module instead (`FxTabsModule`, `FxTableModule`, ...). Do not write your own
  NgModules for standalone code.
- Entry points and their symbols are listed in `node_modules/@flxgde/ui/resources/components/index.md`. Do not guess names.

## Components and signals

- The API is signal based: `input()`, `model()`, `output()`. Form controls expose a `value` model, bind it with
  `[(value)]="state"` where `state` is a `signal`.
- Native elements stay native: `fxButton` and `fxInput` are directives on `<button>` / `<a>` and `<input>` /
  `<textarea>`, so native attributes, events and `routerLink` keep working.
- Boolean inputs work as attributes (`<fx-toggle disabled>`).
- Severities are `primary | secondary | success | info | warn | danger`, sizes are `sm | md | lg`.
- Option based controls (`fx-select`, `fx-multiselect`, `fx-listbox`, `fx-select-button`) take `options`, `optionLabel`,
  `optionValue` (key or function) and `dataKey`.

## Forms

- Every form control works with all four integrations: signals (`[(value)]`), template-driven (`[(ngModel)]`, needs
  `FormsModule`), reactive forms (`formControlName`, needs `ReactiveFormsModule`) and Signal Forms (`[formField]`,
  the `FormField` directive from `@angular/forms/signals`, experimental in Angular 21).
- Text inputs need no integration: `fxInput` sits on the native element, so all form APIs work as usual.
- The error state of a control is `invalid` and `touched`. Untouched required fields are not shown as invalid.
- Signal Forms: controls run through the `ControlValueAccessor` path; `[formField]` sets `invalid`, `required`,
  `touched` and `disabled` on them.
- Use `[(ngModel)]` for the quickest migration from PrimeNG templates; see `node_modules/@flxgde/ui/resources/guides/forms.md`.

## Overlays are services

- Inject the services in a field initializer (`inject()` needs an injection context, in a method it throws NG0203):

  ```ts
  private readonly toast = inject(FxToast);
  private readonly confirm = inject(FxConfirm);
  private readonly dialog = inject(FxDialog);
  ```

- Toast: `this.toast.success('Saved', 'Details')`, also `info`, `warn`, `error`, `clear`. No template element, no
  provider.
- Confirmation: `if (await this.confirm.confirm({ message, header, severity: 'danger' })) { … }`. It returns a
  `Promise<boolean>`, not callbacks.
- Dialog: open a component with `this.dialog.open(Comp, { data })`. Read the data inside the dialog component with
  `injectDialogData<D>()`, close with `FxDialogRef.close(result)`, read the result with `await ref.closed`. Use
  `<fx-dialog header="…">` as the root of the dialog component.
- `fx-inline-dialog` (`[(visible)]`) exists as the `p-dialog` replacement but is discouraged: prefer a component opened
  with `FxDialog`.
- Popup content is placed by the CDK overlay. There is no `appendTo`.

## Styling and theming

- Everything is a CSS variable `--fx-*` (`--fx-primary`, `--fx-radius`, `--fx-bg`, `--fx-fg`, …). Change the look by
  overriding tokens.
- Overrides work globally (`:root`), per subtree (`style="--fx-radius: 0"`) and per instance with component
  variables (`style="--fx-button-radius: 999px"`). Overriding one base color is enough for hover and tint colors
  (derived with `color-mix()`); also set the matching `-contrast` token (`--fx-primary-contrast` is the text on
  `--fx-primary`). Severity colors used as text (`text-fx-<severity>-text`, labels, links, outlined variants) are
  derived from the base color and pass 4.5:1; pin one with `--fx-<severity>-text`. `--fx-ring-color` and `--fx-control-*` are declared on every theme scope (`:root`, `.light`,
  `.dark`, `[data-theme]`): a custom scope (`.admin-area`) does not recompute them, and an override of one of them on
  `:root` must be repeated for `.dark`.
- Dark mode: add the class `dark` or the attribute `data-theme="dark"` to any ancestor, usually `<html>`.
- Tailwind utilities for the tokens exist (`bg-fx-primary`, `text-fx-fg-muted`, `border-fx-border`, `rounded-fx`).
- Details and the full token list: `node_modules/@flxgde/ui/resources/guides/theming.md`.

### Theme presets

- Optional presets `relief`, `soft` and `sharp` (light and dark each): `@import '@flxgde/ui/themes/<name>.css';` after
  `@import '@flxgde/ui/theme.css';` (and after `@import 'tailwindcss'`), then set `data-fx-theme="<name>"` on `<html>`
  or on a subtree. Without the attribute the default theme is unchanged. Dark mode works as usual.
- Presets only set `--fx-*` variables in the `fx-theme` layer; override a preset token with unlayered CSS
  (`[data-fx-theme='relief'] { --fx-primary: … }`, repeat it for `.dark` if the dark value differs).
- Apply `background: var(--fx-page-bg, var(--fx-bg))` to `body`; a preset cannot paint the page itself.
- Put `.light` / `.dark` on the preset element or inside it, not between a dark ancestor and the preset element.
- Keep contrast when you override: 4.5:1 for text, 3:1 for graphics, form control borders and the focus ring. The
  only built-in exception is the Relief light primary as a graphic.
- Surface and typography hooks (`--fx-raised-*`, `--fx-pressed-*`, `--fx-inset-shadow`, `--fx-checked-shadow`,
  `--fx-surface-border`, `--fx-sunken-bg`, `--fx-page-bg`, `--fx-tab-*`, `--fx-heading-*`, `--fx-label-weight`,
  `--fx-text-transform`, `--fx-text-tracking`) are listed in the theming guide.

## Accessibility

- Components set their own roles and ARIA state (`role="switch"` on the toggle, `role="combobox"` on select
  triggers, `aria-busy` on loading buttons, a dialog's accessible name from its `header`). Do not add or override them.
- Add `aria-label` where there is no visible text: icon-only buttons (`iconOnly`), checkboxes and toggles
  without projected label, `fx-progressbar`. A dialog without an `fx-dialog` header needs `ariaLabel`.
- Built-in texts (screen reader labels, paginator, calendar, confirm buttons) are English by default. Translate them
  with `provideFxUi({ labels: { … } })`.

## Migrating from PrimeNG

- Component pages in `node_modules/@flxgde/ui/resources/components/` that have a PrimeNG counterpart end with a
  "Migrating from PrimeNG" section; use it instead of guessing the new names.
- Biggest differences:
  - Date range values are an object `FxDateRange { start, end }`, not an array.
  - Tabs and stepper are value based (`[(value)]`, `<fx-tab [value]>`); nothing is selected automatically.
  - Lazy tab / step bodies use `<ng-template fxTabContent>` / `fxStepContent` instead of a `lazy` input.
  - `severity: 'error'` becomes `danger`; `MessageService`, `ConfirmationService` and `DialogService` become
    `FxToast`, `FxConfirm` and `FxDialog`.
  - `pTemplate="…"` becomes a directive such as `fxOption`, `fxCell`, `fxTableRow`.
  - `appendTo` is not needed; `[style]="{ width }"` on dialogs and drawers becomes the `width` / `size` input.
