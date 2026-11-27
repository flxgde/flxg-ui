# Toast custom content template: implementation plan

Status: planned 2026-11-27. One step, runs in its own git worktree in parallel to the menu work. Read `CLAUDE.md`,
`docs/CONVENTIONS.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md` and `docs/plans/M3.md` ("How to work" applies).

ROADMAP item: "Toast: custom content template". Current state: `projects/ui/toast` – global service `FxToast`
(`show` / `success` / `info` / `warn` / `error` / `dismiss` / `clear`), no template element; the container is a CDK
overlay created on first use; `fx-toast-item` renders icon, summary, detail, close button; `LiveAnnouncer` reads
summary + detail.

PrimeNG 21 equivalent (verify on primeng.dev before writing the MIGRATION row): `<p-toast>` with
`<ng-template #message let-message>` (custom body inside the default frame) and `#headless let-message
let-closeFn="closeFn"` (everything custom). Apps pass extra data via `MessageService.add({ data, … })`.

## Design (main session, simplest option – owner may veto)

- `FxToastOptions` gains `template?: TemplateRef<FxToastTemplateContext>` and `data?: unknown`.
- `FxToastTemplateContext`: `$implicit` = the message (`FxToastMessage`, incl. `data`), `dismiss: () => void`.
- With `template`, `fx-toast-item` keeps its frame (severity border/colour, close button if `closable`, hover pause,
  timer, Escape) and renders the template instead of summary + detail. No "headless" mode now (open question if a
  migration needs it).
- `summary` stays required: it is the text for the `LiveAnnouncer` and the accessible name, also with a template.
- Because there is no template element, the template comes from the calling component (`viewChild` /
  `@ViewChild` of an `<ng-template>`) and is rendered with that template's own injector context
  (`ngTemplateOutlet` + `ngTemplateOutletInjector` if needed – check that inputs/pipes of the caller work).

## Files you may touch

`projects/ui/toast/**`, `projects/showcase/src/app/pages/toast/**`, `docs/MIGRATION.md` (toast row only),
`docs/ARCHITECTURE.md` (toast section only), this plan. Not: `theme.css`, `projects/ui/menu/**`,
`projects/ui/schematics/**` (the migration's toast TODO text stays; mention a needed update under "Open questions"),
`docs/ROADMAP.md`, `docs/plans/owner-questions.md`, shared showcase infrastructure.

## Tasks

- Types, `fx-toast-item` rendering, service passes the options through.
- Tests (behaviour, few): template content is rendered with `$implicit` + `data`; `dismiss()` from the template
  closes the toast; the announcer still gets `summary`.
- Showcase: a "Custom content" demo (`*.example.ts`, e.g. a toast with an avatar and an "Undo" button that calls
  `dismiss`), API table rows (`template`, `data`, `FxToastTemplateContext`).
- MIGRATION row: `pTemplate="message"` / `#message` → `template` option; `#headless` → not built.
- Browser check on your own dev server port (Chrome may not be connected – then say what was not checked).

## Open questions

- Headless mode (`#headless`, no frame) is not built; add a `headless` option if a migrated app needs it.
- `projects/ui/schematics`: the migration's toast TODO text should mention the new `template` / `data` options for
  `#message` / `pTemplate="message"` (not touched here, schematics are off limits for this step).
- The template is rendered by `ngTemplateOutlet` in `fx-toast-item`; it keeps the declaring component's injector
  (inputs, pipes and DI of the caller work). A toast that outlives its declaring component (the template's view is
  destroyed with it) is not guarded against - callers should use sticky templates only from long-lived components.
