# API groups on the showcase docs pages

Owner request 2026-11-27: the API tab is split into groups like PrimeNG's API pages.

## Decisions (owner)

- Groups in this order: Inputs, Outputs, Methods, Templates, CSS variables. Empty groups are not rendered.
- Each group appears in the table of contents.
- Classification is explicit: `ApiRow.kind: 'input' | 'output' | 'method' | 'template' | 'css'` is required on every row
  of every `*.api.ts` and `shared/option-api.ts`.
- Pages with several `sc-api` tables keep working; grouping applies inside each table.
- Generated agent docs get the same groups as headings; the search index links to the group.

## Implementation decisions

- `ScSection` got `subsections` (default empty); `ScApi` returns its groups (id `<api-id>-<kind>`). `ScToc` lists them
  indented below the API entry (only if there is more than one group, otherwise the entry alone is enough).
- No sixth kind `config`: config keys (`config.toast.life`, `FxConfig.firstDayOfWeek`), sub-component or directive
  inputs (`fx-tab [value]`, `fxTooltip`) are `input`; service/ref calls (`ref.close`, `dismiss / clear`) are `method`;
  components used inside templates (`fx-table-checkbox`) and `ng-template[fx…]` are `template`.
- The scripts (`search-index-parse.mjs`) parse `kind` and fail on rows without a valid kind. `API_KINDS` exists twice
  (TS in `shared/api-groups.ts`, JS in the parse script) because the scripts cannot import TS.
- Agent docs: `### Inputs` etc. below `## API`; for titled tables `### Title` plus `#### Inputs`.
- The derived badge (`apiBadge`) stays; it still tells models `[(x)]` apart from plain inputs.

## Open questions

- Should rows of new `.api.ts` files (TreeSelect, OrganizationChart) get `kind` at merge: yes, the build fails otherwise.
