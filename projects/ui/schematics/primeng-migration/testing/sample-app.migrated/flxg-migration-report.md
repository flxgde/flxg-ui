# PrimeNG to @flxg/ui migration report

Written by `ng g @flxg/ui:primeng-migration`. A later run overwrites this file; it is not read by the migration.

- Files scanned: 10
- Files changed: 11
- Rewrites: 372
- TODOs added by this run: 87
- TODOs open in the migrated files: 87
- Warnings: 2

## Changed files

| File | imports | decorators | symbols | elements | attributes | inputs | outputs | values | templates | contexts | providers | stylesheet | TODOs added |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/app/app.config.ts` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| `src/app/app.html` | 0 | 0 | 0 | 28 | 5 | 6 | 5 | 4 | 6 | 0 | 0 | 0 | 20 |
| `src/app/app.ts` | 7 | 6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| `src/app/components.component.ts` | 40 | 38 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/app/components.html` | 0 | 0 | 0 | 109 | 20 | 9 | 18 | 2 | 20 | 4 | 0 | 0 | 33 |
| `src/app/dialog.component.ts` | 1 | 3 | 0 | 4 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 3 |
| `src/app/edge-cases.component.ts` | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| `src/app/services.component.ts` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 18 |
| `src/app/shared.module.ts` | 4 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| `src/app/tags.component.ts` | 4 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| `src/styles.css` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |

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
| `src/app/app.html` | 22 | Remove the element; show toasts with `this.toast.success(summary, detail)` (field `private readonly toast = inject(FxToast)`). A `#message` template becomes the `template` option: `this.toast.show({ summary, template, data })` (context: `$implicit` = message, `dismiss`). |
| `src/app/app.html` | 24 | Remove the element; use `if (await this.confirm.confirm({ message, header }))` (field `private readonly confirm = inject(FxConfirm)`). |
| `src/app/app.html` | 29 | Replace by `<button fxButton (click)="…">Label</button>`: `label` becomes content, `(onClick)` becomes `(click)`, `icon` is projected content. |
| `src/app/app.html` | 44 | The template `summary` of `p-table` has no equivalent; see docs/MIGRATION.md and migrate it by hand. |
| `src/app/app.html` | 50 | Wrap the radios in `<fx-radio-group [(ngModel)]>` and give each `<fx-radio value="…">` its label as content. |
| `src/app/app.html` | 52 | Wrap the former `[target]` in `<fx-block-ui [blocked]="…">`; without a target use `fullScreen`. |
| `src/app/app.html` | 55 | `#footer` is referenced elsewhere (expression or view/content query), so it was not converted; use `fxCardFooter` and update the references by hand. |
| `src/app/app.html` | 63 | `p-card` already has a `footer` template; only the first was converted, merge this one by hand. |
| `src/app/app.html` | 67 | fx-checkbox is boolean only (drop `[binary]`); the label is projected content. |
| `src/app/app.html` | 68 | `(valueChange)` emits the new boolean value itself, not `{ originalEvent, checked }`: where the handler read `$event.checked`, use `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/app.html` | 70 | Range values are `FxDateRange { start, end }` instead of `[from, to]`. |
| `src/app/app.html` | 72 | `(valueChange)` emits the whole value (`Date`, an `FxDateRange` with `selectionMode="range"` or `null`) and also fires when the value is cleared or typed: check the use of `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/app.html` | 79 | A filter template with a multiselect becomes `filter: 'options'` (column config) or `<fx-table-filter type="options" [options]>`. |
| `src/app/app.html` | 80 | `display` has no @flxg/ui equivalent on `<fx-table-filter>` – remove it or check docs/MIGRATION.md |
| `src/app/app.html` | 89 | `caption` of `p-table` is not a direct child of it; move it into the host and migrate it by hand (docs/MIGRATION.md). |
| `src/app/app.ts` | 6 | Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`). |
| `src/app/app.ts` | 7 | Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`. |
| `src/app/app.ts` | 10 | `Ripple` has no @flxg/ui mapping, migrate it by hand (docs/MIGRATION.md). |
| `src/app/app.ts` | 13 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/app.ts` | 23 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/components.html` | 2 | `(valueChange)` emits the new boolean value itself, not `{ originalEvent, checked }`: where the handler read `$event.checked`, use `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/components.html` | 12 | Replace `[style]` by `size`; `[fullScreen]="true"` becomes `position="full"`. |
| `src/app/components.html` | 28 | fx-tab is not a link: use a `<nav>` with `<a routerLink routerLinkActive>` or bind `[value]` to the URL. |
| `src/app/components.html` | 49 | Replace `(click)="op.toggle($event)"` by `[fxPopoverTrigger]="op"`; `op.hide()` becomes `op.close()`. |
| `src/app/components.html` | 52 | Rename `[model]` to `[items]` and `[popup]` + `menu.toggle($event)` to `[fxMenuTrigger]="menu"`. |
| `src/app/components.html` | 54 | Add the `tiered` input to `<fx-menu>` (submenus); `[popup]` + `menu.toggle($event)` becomes `[fxMenuTrigger]="menu"` on the trigger. |
| `src/app/components.html` | 56 | Put `[fxContextMenuTrigger]="menu"` on the element of `[target]` (for `[global]` on an element wrapping the app content) and remove `target` / `global`; `triggerEvent` / `pressDelay` are not built. |
| `src/app/components.html` | 60 | `iconPosition` moves to the icon: `<fx-input-icon position="start\|end">`. |
| `src/app/components.html` | 62 | The icon is projected content: `<fx-input-icon><i class="pi pi-search"></i></fx-input-icon>`. |
| `src/app/components.html` | 84 | `(valueChange)` emits the new value itself, not `{ originalEvent, value }` (`itemValue` of p-multiselect is gone): replace `$event.value` by `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/components.html` | 86 | `(valueChange)` emits the new value itself, not `{ originalEvent, value }` (`itemValue` of p-multiselect is gone): replace `$event.value` by `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/components.html` | 105 | There is no `scrollable` input: remove it, `scrollHeight` alone makes the body scroll (`virtualScroll` needs `scrollHeight`). |
| `src/app/components.html` | 109 | Only cell editing exists and `editMode` is gone: remove it (row editing, `editMode="row"`, is not built). |
| `src/app/components.html` | 110 | Row editing is not built (only cell editing: `fxEditableCell`): edit in your own way. |
| `src/app/components.html` | 111 | `(editInit)` / `(editComplete)` / `(editCancel)` emit `{ row, field, index, originalEvent }`: the PrimeNG `data` is `row`, `index` is the index within the page (`-1` when the row left the page) and `originalEvent` is also set on `editInit`. |
| `src/app/components.html` | 113 | `index` counts within the current page; PrimeNG `rowIndex` included the page offset (`first`) when the table had a paginator: add the offset yourself if you need the position in `value`. |
| `src/app/components.html` | 115 | Row editing is not built (only cell editing: `fxEditableCell`): edit in your own way. |
| `src/app/components.html` | 117 | Not built: the first input, textarea, select, button, combobox or focusable element of the editor gets the focus. |
| `src/app/components.html` | 118 | Not needed: the table provides the row index in the edit events. |
| `src/app/components.html` | 128 | Only cell editing exists and `editMode` is gone: remove it (row editing, `editMode="row"`, is not built). |
| `src/app/components.html` | 130 | `(columnReorder)` emits `{ previousIndex, currentIndex, columns }`, PrimeNG `(onColReorder)` emitted `{ dragIndex, dropIndex, columns }`: rename the properties you read (`dragIndex` -> `previousIndex`, `dropIndex` -> `currentIndex`). |
| `src/app/components.html` | 135 | Set the column `field`: `<th [fxReorderableColumn]="column.field">` (PrimeNG `pReorderableColumn` has no value) inside a header that loops over the `columns` of the `fxTableHeader` context. |
| `src/app/components.html` | 139 | `index` counts within the current page; PrimeNG `rowIndex` included the page offset (`first`) when the table had a paginator: add the offset yourself if you need the position in `value`. |
| `src/app/components.html` | 149 | A filter template with a multiselect becomes `filter: 'options'` (column config) or `<fx-table-filter type="options" [options]>`. |
| `src/app/components.html` | 150 | `[showMenu]` has no @flxg/ui equivalent on `<fx-table-filter>` – remove it or check docs/MIGRATION.md |
| `src/app/components.html` | 153 | `(valueChange)` emits the new value itself, not `{ originalEvent, value }` (`itemValue` of p-multiselect is gone): replace `$event.value` by `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction. |
| `src/app/components.html` | 164 | `dataKey` has no @flxg/ui equivalent on `<fx-tree-table>` – remove it or check docs/MIGRATION.md |
| `src/app/components.html` | 167 | `row.level` is 1-based (PrimeNG `rowNode.level` is 0-based): check the arithmetic that uses it. |
| `src/app/components.html` | 176 | `appendTo` has no @flxg/ui equivalent on `<fx-datepicker>` – remove it or check docs/MIGRATION.md |
| `src/app/components.html` | 178 | Range values are `FxDateRange { start, end }` instead of `[from, to]`. |
| `src/app/components.html` | 179 | Inline calendar: use `<fx-calendar>` (import `FxCalendar` from `@flxg/ui/datepicker`). |
| `src/app/components.html` | 187 | Replace `[style]="{ width }"` by `width` (or move the content into a component opened with `FxDialog`). |
| `src/app/components.html` | 191 | `icon` and `(onHover)` have no @flxg/ui equivalent on `<fx-tag>` – remove them or check docs/MIGRATION.md |
| `src/app/dialog.component.ts` | 14 | `help` and `contrast` have no equivalent: use `secondary` or override a token. |
| `src/app/dialog.component.ts` | 17 | This inline template contains `${}` substitutions and was not migrated; migrate it by hand (docs/MIGRATION.md). |
| `src/app/dialog.component.ts` | 25 | This `templateUrl` points outside the migrated path or is not an .html file; migrate that template by hand (docs/MIGRATION.md). |
| `src/app/edge-cases.component.ts` | 2 | Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`. |
| `src/app/edge-cases.component.ts` | 5 | `TableModule` is re-exported with `export { ... }`, migrate it by hand (docs/MIGRATION.md). |
| `src/app/edge-cases.component.ts` | 16 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/edge-cases.component.ts` | 30 | `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template. |
| `src/app/services.component.ts` | 7 | `ConfirmationService` is not needed in `providers`: `FxConfirm` is `providedIn: 'root'`, remove the entry. |
| `src/app/services.component.ts` | 8 | `MessageService` is not needed in `providers`: `FxToast` is `providedIn: 'root'`, remove the entry. |
| `src/app/services.component.ts` | 9 | `DialogService` is not needed in `providers`: `FxDialog` is `providedIn: 'root'`, remove the entry. |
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
| `src/app/services.component.ts` | 52 | Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`. |
| `src/app/services.component.ts` | 53 | Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method. |
| `src/app/shared.module.ts` | 6 | `DynamicDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; open dialogs with `FxDialog`. |
| `src/app/tags.component.ts` | 3 | Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`). |
| `src/styles.css` | 3 | optional preset: @import '@flxg/ui/themes/relief.css'; (or soft.css, sharp.css) |

## Warnings

- /src/app/dialog.component.ts: templateUrl "../../shared/external.html" is outside the migrated path or not .html.
- /src/app/dialog.component.ts: inline template skipped (this inline template contains `${}` substitutions).
