# Required-field demos: implementation plan

Status: done (2026-11-27), browser-checked (red border + aria-invalid on all four pages). Small, one commit. "How to work" of `docs/plans/M3.md` applies.

## Goal

The generic invalid state (`docs/plans/m8-followups.md` step 3) could not be checked in the browser on select,
multiselect, listbox and field because those pages have no required ngModel / reactive demo, only static "Invalid"
examples.

## Tasks

- Add one live demo per page (select, multiselect, listbox, field) as a self-contained `*.example.ts`: a required
  control bound with **reactive forms** (`Validators.required`) or **ngModel** (`required`) – alternate between the
  two across pages so both APIs are shown; a hint text "Leave the field empty and move on to see the error state".
  Field page: a FloatLabel and an IftaLabel around a required `fxInput`.
- Wire each into its page HTML with `<sc-demo>` (title "Required", short description); check
  `scripts/check-examples.mjs` and the angular.json example asset globs (existing per-page globs should cover new
  files).
- No new library code. If a demo shows that the red border or `aria-invalid` does not appear, stop and report
  instead of fixing the library.
- Tests: none new (behavior is covered by the form-control specs); lint, test, build green.

## Open questions

- (fill in while implementing)
