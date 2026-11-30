# Testing

Few, meaningful tests. A test must fail when behavior breaks – and only then.

## Test

- **Contracts:** value flow (`[(value)]`, reactive forms: write/change/touched/disabled, `null` handling).
- **Accessibility semantics:** roles, `aria-*` state (`aria-expanded`, `aria-disabled`, `aria-busy`), focusability.
- **Interaction logic:** anything with a decision in it (compareWith, clearing indeterminate, keyboard handling,
  sorting/paging in the table, overlay open/close/result).

## Don't test

- CSS classes, Tailwind strings, inline styles or DOM structure – styling changes must never break tests.
- Pure display components without logic (tag, badge, spinner, card).
- Angular or the CDK itself.

## How

- Shared logic is tested **once** centrally (e.g. `src/lib/form-control.spec.ts` covers the CVA bridge for all
  controls). Component tests only cover what the component adds.
- Aim for 1–3 tests per component; one test may assert a whole scenario.
- Test through a small host component and the DOM like a user would (click the label, read `aria-*`).
- After interactions, `await fixture.whenStable()` before asserting on the DOM (zoneless change detection).

## Verifying without a browser

- Throwaway specs are fine for checking showcase behavior (e.g. render a page, type into each form, read the
  output) – delete them afterwards; only keep tests that follow the rules above.
- Overlays (toast, dialog, menu, …) render into `document` (`.cdk-overlay-container`), query them there.
- Fake timers (`vi.useFakeTimers()`) for delays (tooltip delay, toast life).

## Consumer compatibility check (before releases / after packaging changes)

```bash
npm run build:ui && (cd dist/ui && npm pack --pack-destination <scratch>)
# in a fresh Angular 21 app (ng new … + tailwindcss, @tailwindcss/postcss, @angular/cdk@21):
npm i <scratch>/flxgde-ui-<version>.tgz
# styles.css: @import 'tailwindcss'; @import '@flxgde/ui/theme.css'; @source '../node_modules/@flxgde/ui';
ng build   # use a few components incl. overlays; check the generated CSS contains the library classes
```

Run: `npm test` (library + showcase, single run), `npm run test:watch` for the library.
