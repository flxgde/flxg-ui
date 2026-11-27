# Menu extensions: implementation plan

Status: done 2026-11-27 (all three steps merged; p-tieredMenu / p-contextMenu schematic mapping added by the main session; browser-checked 2026-11-27). Written for an implementing agent (`milestone-implementer`), runs in its own git worktree
in parallel to other work. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md` and
`docs/plans/M3.md` ("How to work" applies: steps in order, one commit per step, only the listed tests, each test must
fail without its feature, stop and report instead of guessing).

ROADMAP item: "Menu: submenus, `routerLink` items, context menu trigger". Current state: `projects/ui/menu`
(`fx-menu` with `[items]`, `[fxMenuTrigger]`, `FxMenuItem` = label, icon, command, disabled, separator, danger),
built on `@angular/cdk/menu`. Verify every PrimeNG 21 name on primeng.dev (MenuItem API, p-menu, p-tieredmenu,
p-contextmenu) before writing MIGRATION rows; inputs not listed here go to "Open questions" and are **not** built.

## Decisions (owner, 2026-11-27 – do not change without asking)

- **Nested `items` behave like PrimeNG:** in `fx-menu` an item with `items` is a **group** (a non-interactive header
  with its label, followed by its children; groups are one level deep, like `p-menu`). With the input `tiered` (like
  `p-tieredMenu`) and in the context menu, an item with `items` opens a real **submenu** (`cdkMenuTriggerFor`,
  ArrowRight / ArrowLeft, any depth). Migrated PrimeNG data keeps its shape.

## Files you may touch

`projects/ui/menu/**`, `projects/showcase/src/app/pages/menu/**`, `docs/MIGRATION.md` (menu rows only),
`docs/ARCHITECTURE.md` (menu section only), this plan. Not: `theme.css`, `FxDropdown`, `sc-demo`, shared showcase
infrastructure, `projects/ui/schematics/**`, `docs/ROADMAP.md`, `docs/plans/owner-questions.md`. If one of those
seems necessary, stop and write it into "Open questions".

## Step 1 – Item model, groups, links (done 2026-11-27, browser-checked 2026-11-27)

- `FxMenuItem` gains: `items?: FxMenuItem[]`, `routerLink?: string | unknown[]`, `queryParams`, `fragment`, `url`,
  `target`, `visible?: boolean` (false hides), `id`, `ariaLabel` (if the PrimeNG `MenuItem` has them – check), and
  `command?: (event: FxMenuItemCommandEvent) => void` with `{ originalEvent, item }` (PrimeNG shape; a zero-argument
  function stays assignable).
- `fx-menu` renders groups (header `role="presentation"` / group with `role="group"` + `aria-labelledby`; check the
  CDK menu docs / WAI-ARIA menu pattern for the right roles) and link items: `routerLink` → `<a cdkMenuItem
[routerLink]>` (import `RouterLink` only there; the menu must keep working without a router provider when no
  `routerLink` item exists – check), `url` → `<a [href] [target]>` with `rel="noopener"` for `_blank`.
- Tests: group header + children rendered, `visible: false` hidden, `command` receives `{ originalEvent, item }`,
  `routerLink` navigates (RouterTestingHarness or `provideRouter`), `url` item renders a link.
- Showcase: groups + links demo (`*.example.ts`), API table update, MIGRATION row for `p-menu` updated.

## Step 2 – Tiered menu (submenus) (done 2026-11-27, browser-checked 2026-11-27) (done 2026-11-27, browser check open)

- Input `tiered` (boolean): items with `items` become submenu triggers (`cdkMenuTriggerFor` to a nested
  `ng-template` with `cdkMenu`, recursive), chevron icon (RTL-aware), ArrowRight / ArrowLeft / Escape from the CDK.
- Tests: ArrowRight opens the submenu and focuses its first item, Escape / ArrowLeft returns to the parent item,
  `command` of a nested item fires and closes the whole menu.
- Showcase: tiered demo; MIGRATION row for `p-tieredMenu`.

## Step 3 – Context menu (done 2026-11-27, browser-checked 2026-11-27) (done 2026-11-27, browser check open)

- Directive `[fxContextMenuTrigger]="menu"` on any element (CDK `CdkContextMenuTrigger` as host directive, like
  `FxMenuTrigger`), opens `fx-menu` at the pointer on right click / Shift+F10 / the context menu key; submenus as in
  step 2 (context menus are always tiered).
- Tests: `contextmenu` event opens the menu, Escape closes it and returns focus, disabled trigger does not open.
- Showcase: context menu demo (on a card / table row); MIGRATION row for `p-contextMenu` (`[target]` / `global` →
  directive on the element; `global` is not built unless trivial).

## Done means

Per step: lint, test, build pass; showcase page updated; MIGRATION + ARCHITECTURE updated; browser check of the menu
page on your own dev server port (Chrome) if connected, otherwise say what was not checked visually.

## Open questions

- PrimeNG `MenuItem` fields not mapped (tooltip, badge, style/styleClass, title, queryParamsHandling,
  routerLinkActiveOptions, state, expanded, escape, ...): not built; `id` exists in PrimeNG 21's `MenuItem` (checked in
  the `primeng@21.1.10` typings by the main session), `ariaLabel` does not (documented as an @flxg/ui addition).
- Only the root list of a non-tiered menu renders groups; every `items` below the root (inside a group or a submenu) is a submenu.
- `p-tieredMenu` has no own MIGRATION row / schematic mapping yet (the mapping lives in `projects/ui/schematics`, off-limits here; documented in the `p-menu` row). The main session adds the mapping after the merge.
- Step 2 tests cover ArrowRight/ArrowLeft and nested command closing; Escape comes from the CDK and is not unit-tested.
- Step 3: `p-contextMenu` has no own MIGRATION row / schematic mapping (documented in the `p-menu` row; the main
  session adds the mapping). `global` is not built (workaround: directive on a wrapper element). Shift+F10 / menu key
  rely on the browser firing `contextmenu`; only the synthetic event is unit-tested. Focus return after close is
  our own addition (`CdkContextMenuTrigger` never restores focus, the regular trigger does); only done when focus
  was inside the menu as it closed. A non-focusable host gets `tabindex="0"`.
- Enter on link items relies on the browser's native click (CDK `eventDispatchesNativeClick`); synthetic untrusted
  Enter events do not click, so only Space is covered by a unit test.
- Browser check 2026-11-27 (main, :4300): groups, links (Space), tiered (hover, arrows, Escape, disabled trigger),
  context menu (right click, Shift+F10, Escape focus return, blank click) OK. Cosmetic: a flipped nested submenu
  overlaps the root menu edge by ~3px at 886px width. Disabled items stay focusable (`aria-disabled`, WAI-ARIA
  menu pattern). Not checked: RTL (the showcase has no dir toggle).
