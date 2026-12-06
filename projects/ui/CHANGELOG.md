# Changelog

## 0.1.2 (2026-12-06)

Fixes from a full repo audit.

### Bug Fixes

- **popover:** an outside click no longer pulls focus back to the trigger.
- **slider:** range thumbs on the same value can be dragged in both directions again.
- **table:** a changed `stateKey` restores the state stored under the new key instead of overwriting it; a stored
  `first` is aligned to a page start; the active filter count matches the filtered rows; paging no longer re-sorts
  and re-filters all rows; select all is fast with thousands of rows.
- **table:** the date filter only reads ISO strings (`2026-02-01`, `2026-02-01T10:00`); locale strings such as
  `01.02.2026`, space-separated date times and impossible days no longer match.
- **multiselect, listbox, select-button:** fast selection checks for large option lists; a non-array value no longer
  throws.
- **datepicker:** typed dates work in locales with literal text around the date (`hu-HU`, `bg-BG`), and valid times
  on DST change days are accepted; `aria-required` follows `Validators.required` (also radio group).
- **config:** an invalid `locale` (`de_DE`) falls back to the browser locale with a dev-mode warning instead of
  crashing calendars and filters.
- **primeng-migration:** inline templates with TODOs migrate on re-runs; the theme import lands after `@use` /
  `@forward`; no duplicate import next to an existing `import type`; a missing `--path` is an error.
- **package:** the published tarball no longer contains the nested development `package.json` files.

### Notes

- `FxTableState.filters` must be replaced, not mutated in place: the table re-filters only when the reference changes.

## 0.1.1 (2026-12-06)

No changes to the library. First release published by CI via npm trusted publishing (with provenance), to verify
the release pipeline.

## 0.1.0 (2026-12-06)

First release. An overview of what the package contains.

### Features

- **Form controls:** `button`, `input`, `field` (icon fields, input groups, float labels), `checkbox`, `radio`,
  `select`, `multiselect`, `tree-select`, `select-button`, `listbox`, `toggle`, `slider`, `datepicker` (dates, ranges,
  inline calendar). All value controls support `[(value)]`, `ngModel`, reactive forms and Signal Forms.
- **Overlays:** `dialog` and `confirm` (service-based), `toast`, `block-ui`, `drawer`, `tooltip`, `popover`, `menu`
  (action, context and submenus) on top of the Angular CDK.
- **Table and trees:** `table` (CDK table: sorting, filtering, selection, row expansion, inline editing, column
  reorder, lazy loading), `tree`, `tree-table`, `organization-chart`, `timeline`.
- **Navigation and layout:** `tabs`, `stepper`, `breadcrumb`, `card`, `panel`, `inplace`, `divider`.
- **Display:** `tag`, `badge`, `avatar`, `chip`, `spinner`, `progressbar`, `meter-group`, `message`, `skeleton`.
- **Theming:** all colors, radii and sizes are `--fx-*` CSS custom properties with dark mode; override them globally,
  per subtree or per instance. Three presets (`relief`, `soft`, `sharp`) in `@flxgde/ui/themes/*.css`. The showcase
  has a theme designer for editing the tokens live.
- **PrimeNG migration:** `ng generate @flxgde/ui:primeng-migration` converts imports, templates, providers and the
  theme import of a PrimeNG 21 project and leaves `TODO(flxg-migration)` comments plus a report for the rest.
- **Agent docs:** markdown docs for coding agents (best practices, one page per component, guides) in
  `resources/`, announced in `package.json` under the `flxgde` key.
- **Angular support:** Angular 21 and 22 (peer dependencies `>=21.0.0 <23.0.0`), standalone, OnPush, signals only,
  zoneless-ready. Runtime dependencies besides Angular: `@angular/cdk` (peer) and `tslib`.

### Known limitations

See [Known limitations](https://github.com/flxgde/flxg-ui/blob/main/docs/ROADMAP.md#known-limitations) in the
roadmap. `@flxgde/ui/private` is internal and has no stability guarantee.
