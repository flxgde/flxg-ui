# M0–M2 browser check fixes: implementation plan

Status: done (2026-11-27), reviewed and browser-checked. Browser check of the M0–M2 pages (getting-started … popover) found nothing blocking;
the owner picked these four fixes. "How to work" of `docs/plans/M3.md` applies. One commit for all four is fine
(small), lint + test + build green.

## Fixes

1. **Dialog initial focus** – `FxDialog.open` (`projects/ui/dialog/`): opening "Edit user" focuses the close (x)
   button because it is the first tabbable element. Target: focus the first tabbable element of the dialog
   **content** (fallback: the dialog container), like PrimeNG. Check how `cdk/dialog` `autoFocus` is set today; a
   caller-provided `autoFocus` must still win. The destructive confirm keeps its focus on Cancel. Test: an opened
   dialog with a text field focuses the field, not the close button.
2. **Toast below the showcase top bar** – a top-right toast covers the sticky top bar's Theme button. Add a
   position offset token if none exists (e.g. `--fx-toast-offset`, default today's value; check theme.css and
   `scripts/check-theme-tokens.mjs`) and set it in the showcase so toasts start below the top bar. Document the token
   (toast API "CSS variables" row, theming docs if tokens are listed there).
3. **Toast: Escape dismisses** – Escape closes the most recently shown toast (no focus needed: a document keydown
   listener while at least one toast is visible, ignore when an overlay with its own Escape handling (dialog,
   popover, menu, select) is open – e.g. skip if `event.defaultPrevented` or the CDK overlay keyboard dispatcher
   already handled it). Pausing timers stays as is. Test: show two toasts, Escape removes the newest one.
   MIGRATION note (PrimeNG has no Escape dismissal).
4. **Showcase texts** – panel custom-header example: the "Refresh" button gets a small visible action (e.g. updates
   a "Refreshed at hh:mm:ss" line). Theme menu text "Theme designer uses the Default preset" is confusing while
   Relief is active – reword so it says the designer edits its own copy of the tokens starting from the Default
   preset (check `projects/showcase/src/app/layout/` for the wording and the actual behavior first).

## Open questions

- Done (2026-11-27). Decisions: (1) `FxDialog.open` default `autoFocus` is now a selector for the first tabbable element
  inside `[data-fx-dialog-body]` plus an `afterNextRender` fallback that focuses the dialog container when nothing
  matched; a caller `autoFocus` wins. Dialogs without `fx-dialog` layout have no body marker and now focus the
  container instead of the first tabbable. `FxTemplateDialog` / `fx-dialog-inline` still use the CDK default
  (`first-tabbable`, i.e. the close button) – same fix there? (2) `--fx-toast-offset` applies to the top / bottom edge
  only (not left / right); showcase sets 4.5rem on `:root`. (3) Toast Escape is skipped when any other
  `.cdk-overlay-pane` exists (dialog, popover, menu, select, tooltip) or the event is `defaultPrevented`.
- Review round (2026-11-27): the fallback now tries the first tabbable in the whole pane before the container
  (raw dialogs keep focusing their first field). `FxTemplateDialog` (inline dialog, drawer) uses the same default; the
  drawer body got `data-fx-dialog-body`. Popover and dropdown call `preventDefault()` on Escape (toast would
  otherwise also close under reduced motion). Panel header: single `<ng-content>` inside `<ng-template #title>`
  rendered via `ngTemplateOutlet` in both branches. Theme-menu hint rewritten after checking `ThemeHandover`
  (it copies preset/accent/radius into designer overrides and resets accent/radius in the menu).
