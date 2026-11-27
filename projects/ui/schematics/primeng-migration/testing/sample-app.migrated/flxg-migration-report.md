# PrimeNG to @flxg/ui migration report

Written by `ng g @flxg/ui:primeng-migration`. A later run overwrites this file; it is not read by the migration.

- Files scanned: 10
- Files changed: 11
- Rewrites: 332
- TODOs added by this run: 60
- TODOs open in the migrated files: 60
- Warnings: 2

## Changed files

| File | imports | decorators | symbols | elements | attributes | inputs | outputs | values | templates | providers | stylesheet | TODOs added |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/app/app.config.ts` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| `src/app/app.html` | 0 | 0 | 0 | 28 | 5 | 6 | 3 | 4 | 6 | 0 | 0 | 17 |
| `src/app/app.ts` | 7 | 6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| `src/app/components.component.ts` | 40 | 38 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/app/components.html` | 0 | 0 | 0 | 98 | 16 | 4 | 9 | 2 | 15 | 0 | 0 | 11 |
| `src/app/dialog.component.ts` | 1 | 3 | 0 | 4 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 3 |
| `src/app/edge-cases.component.ts` | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| `src/app/services.component.ts` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 16 |
| `src/app/shared.module.ts` | 4 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| `src/app/tags.component.ts` | 4 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| `src/styles.css` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |

## Open TODOs

Find them in the code with `grep -rn "TODO(flxg-migration)" src`.

| File | Line | TODO |
| --- | ---: | --- |
| `src/app/app.config.ts` | 7 | Remove `providePrimeNG` and the `primeng/config` import once no `primeng/*` import is left. |
| `src/app/app.html` | 1 | Replace by `<button fxButton (click)="…">Label</button>`: `label` becomes content, `(onClick)` becomes `(click)`, `icon` is projected content. |
| `src/app/app.html` | 7 | `help` and `contrast` have no equivalent: use `secondary` or override a token. |
| `src/app/app.html` | 8 | `styleClass` was not renamed to `class` because the element already has `class`; merge them by hand. |
| `src/app/app.html` | 13 | Replace `[style]="{ width }"` by `width` (or move the content into a component opened with `FxDialog`). |
| `src/app/app.html` | 19 | Elements inside this i18n message were not renamed (renaming changes the i18n message id); migrate them by hand and update the translations. |
| `src/app/app.html` | 22 | Remove the element; show toasts with `this.toast.success(summary, detail)` (field `private readonly toast = inject(FxToast)`). |
| `src/app/app.html` | 24 | Remove the element; use `if (await this.confirm.confirm({ message, header }))` (field `private readonly confirm = inject(FxConfirm)`). |
| `src/app/app.html` | 29 | Replace by `<button fxButton (click)="…">Label</button>`: `label` becomes content, `(onClick)` becomes `(click)`, `icon` is projected content. |
| `src/app/app.html` | 44 | The template `summary` of `p-table` has no equivalent; see docs/MIGRATION.md and migrate it by hand. |
| `src/app/app.html` | 50 | Wrap the radios in `<fx-radio-group [(ngModel)]>` and give each `<fx-radio value="…">` its label as content. |
| `src/app/app.html` | 52 | Wrap the former `[target]` in `<fx-block-ui [blocked]="…">`; without a target use `fullScreen`. |
| `src/app/app.html` | 55 | `#footer` is referenced elsewhere (expression or view/content query), so it was not converted; use `fxCardFooter` and update the references by hand. |
| `src/app/app.html` | 63 | `p-card` already has a `footer` template; only the first was converted, merge this one by hand. |
| `src/app/app.html` | 67 | fx-checkbox is boolean only (drop `[binary]`); the label is projected content. |
| `src/app/app.html` | 69 | Range values are `FxDateRange { start, end }` instead of `[from, to]`. |
| `src/app/app.html` | 77 | A filter template with a multiselect becomes `filter: 'options'` (column config) or `<fx-table-filter type="options" [options]>`. |
| `src/app/app.html` | 86 | `caption` of `p-table` is not a direct child of it; move it into the host and migrate it by hand (docs/MIGRATION.md). |
| `src/app/app.ts` | 6 | Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`). |
| `src/app/app.ts` | 7 | Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`. |
| `src/app/app.ts` | 10 | `Ripple` has no @flxg/ui mapping, migrate it by hand (docs/MIGRATION.md). |
| `src/app/app.ts` | 15 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/app.ts` | 23 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/components.html` | 11 | Replace `[style]` by `size`; `[fullScreen]="true"` becomes `position="full"`. |
| `src/app/components.html` | 27 | fx-tab is not a link: use a `<nav>` with `<a routerLink routerLinkActive>` or bind `[value]` to the URL. |
| `src/app/components.html` | 48 | Replace `(click)="op.toggle($event)"` by `[fxPopoverTrigger]="op"`; `op.hide()` becomes `op.close()`. |
| `src/app/components.html` | 51 | Rename `[model]` to `[items]` and `[popup]` + `menu.toggle($event)` to `[fxMenuTrigger]="menu"`. |
| `src/app/components.html` | 55 | `iconPosition` moves to the icon: `<fx-input-icon position="start\|end">`. |
| `src/app/components.html` | 57 | The icon is projected content: `<fx-input-icon><i class="pi pi-search"></i></fx-input-icon>`. |
| `src/app/components.html` | 98 | There is no `scrollable` input: remove it, `scrollHeight` alone makes the body scroll (`virtualScroll` needs `scrollHeight`). |
| `src/app/components.html` | 107 | A filter template with a multiselect becomes `filter: 'options'` (column config) or `<fx-table-filter type="options" [options]>`. |
| `src/app/components.html` | 131 | Range values are `FxDateRange { start, end }` instead of `[from, to]`. |
| `src/app/components.html` | 132 | Inline calendar: use `<fx-calendar>` (import `FxCalendar` from `@flxg/ui/datepicker`). |
| `src/app/components.html` | 140 | Replace `[style]="{ width }"` by `width` (or move the content into a component opened with `FxDialog`). |
| `src/app/dialog.component.ts` | 14 | `help` and `contrast` have no equivalent: use `secondary` or override a token. |
| `src/app/dialog.component.ts` | 20 | This inline template contains `${}` substitutions and was not migrated; migrate it by hand (docs/MIGRATION.md). |
| `src/app/dialog.component.ts` | 25 | This `templateUrl` points outside the migrated path or is not an .html file; migrate that template by hand (docs/MIGRATION.md). |
| `src/app/edge-cases.component.ts` | 2 | Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`. |
| `src/app/edge-cases.component.ts` | 5 | `TableModule` is re-exported with `export { ... }`, migrate it by hand (docs/MIGRATION.md). |
| `src/app/edge-cases.component.ts` | 18 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/edge-cases.component.ts` | 30 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/services.component.ts` | 10 | `ConfirmationService` is not needed in `providers`: `FxConfirm` is `providedIn: 'root'`, remove the entry. |
| `src/app/services.component.ts` | 11 | `MessageService` is not needed in `providers`: `FxToast` is `providedIn: 'root'`, remove the entry. |
| `src/app/services.component.ts` | 12 | `DialogService` is not needed in `providers`: `FxDialog` is `providedIn: 'root'`, remove the entry. |
| `src/app/services.component.ts` | 16 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/services.component.ts` | 18 | Replace `ConfirmationService` by `inject(FxConfirm)` in a field or constructor: `private readonly confirm = inject(FxConfirm)`. |
| `src/app/services.component.ts` | 22 | Replace `DialogService` by `inject(FxDialog)` in a field or constructor: `private readonly dialog = inject(FxDialog)`. |
| `src/app/services.component.ts` | 24 | Replace `DynamicDialogConfig` data access by `injectDialogData()` (field initializer or constructor). |
| `src/app/services.component.ts` | 27 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/services.component.ts` | 32 | Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method. |
| `src/app/services.component.ts` | 34 | Replace `MessageService.clear()` by `this.toast.clear()`; declare the field `private readonly toast = inject(FxToast)`. |
| `src/app/services.component.ts` | 36 | Replace `DialogService.open(Comp, { data, header })` by `this.dialog.open(Comp, { data })`; the header lives in the component. Declare the field `private readonly dialog = inject(FxDialog)`, `inject()` throws in a method. |
| `src/app/services.component.ts` | 39 | `ref.onClose.subscribe(r => …)` becomes `const r = await ref.closed` (resolves after the leave animation) or the `ref.result` signal. |
| `src/app/services.component.ts` | 42 | Replace `MessageService.clear()` by `this.toast.clear()`; declare the field `private readonly toast = inject(FxToast)`. |
| `src/app/services.component.ts` | 47 | Replace `ConfirmationService.confirm({ accept, reject })` by `if (await this.confirm.confirm({ message, header }))`; declare the field `private readonly confirm = inject(FxConfirm)`, `inject()` throws in a method. |
| `src/app/services.component.ts` | 49 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/services.component.ts` | 50 | Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method. |
| `src/app/shared.module.ts` | 7 | `DynamicDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; open dialogs with `FxDialog`. |
| `src/app/tags.component.ts` | 3 | Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`). |
| `src/styles.css` | 3 | optional preset: @import '@flxg/ui/themes/relief.css'; (or soft.css, sharp.css) |

## Warnings

- /src/app/dialog.component.ts: templateUrl "../../shared/external.html" is outside the migrated path or not .html.
- /src/app/dialog.component.ts: inline template skipped (this inline template contains `${}` substitutions).
