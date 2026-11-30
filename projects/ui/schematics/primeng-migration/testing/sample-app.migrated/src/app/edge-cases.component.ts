import { Component } from '@angular/core';
// TODO(flxg-migration): Replace `SelectItem` by `FxOptionItem` (`@flxgde/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`.
import type { SelectItem } from 'primeng/api';
import type { FxMenuItem } from '@flxgde/ui/menu';
// TODO(flxg-migration): `TableModule` is re-exported with `export { ... }`, migrate it by hand (docs/MIGRATION.md).
import { TableModule } from 'primeng/table';
import { FxTag } from '@flxgde/ui/tag';

export const deps = { TagModule: FxTag };
export { TableModule };

export function shadowed(TagModule: number): number {
  return TagModule + 1;
}

// TODO(flxg-migration): `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template.
@Component({
  selector: 'app-edge-cases',
  imports: [
    // keep me
    FxTag,
  ],
  template: '',
})
export class EdgeCases {
  items: FxMenuItem[] = [];
  options: SelectItem[] = [];
}

// TODO(flxg-migration): `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template.
@Component({ selector: 'app-toast-only', imports: [], template: '' })
export class ToastOnly {}
