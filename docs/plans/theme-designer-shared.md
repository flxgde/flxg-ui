# Theme designer: shared tokens for both modes

Owner request 2026-11-27. Showcase only (`projects/showcase/src/app/pages/theme-designer/`, `theme-handover.ts`).

## Decisions

- `ThemeToken.perMode`: true for the tokens the library's `.dark` block redefines (colors, `shadow`, `shadow-lg`,
  `text-mix`) and all other color / shadow / `*-bg-image` tokens. Derived from `kind` and the name in `theme-tokens.ts`.
  Everything else (lengths, motion, typography hooks) is shared.
- `ScThemeOverrides` has a third set `shared`; `count`, `changed`, `remove`, `resetAll`, `replaceAll` and the
  `localStorage` data include it. Old data: shared tokens found in `light` / `dark` move to `shared`, light wins.
- `themeCss(light, dark, shared, important)`: shared overrides form one block (`:root, .light, .dark, [data-theme=…]`)
  that comes first (also in the export). Mode blocks and shared block set disjoint tokens, so there is no clash; the
  unlayered rules beat the layered library presets, the live style adds `!important`.
- UI: section "Both modes" above the Light / Dark tabs (shared tokens only); the tabs list per-mode tokens only.
  Shared placeholders come from the light probe.
- Theme menu hand-over: the radius goes into `shared`, the accent stays per mode.

## Open questions

- `--fx-ring-color` is derived from `--fx-primary` (a color), so it stays per mode; `--fx-control-*` colors too.
