# Changelog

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
