import { Component } from '@angular/core';
// TODO(flxg-migration): Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`.
import type { SelectItem } from 'primeng/api';
import type { FxMenuItem } from '@flxg/ui/menu';
// TODO(flxg-migration): `TableModule` is re-exported with `export { ... }`, migrate it by hand (docs/MIGRATION.md).
import { TableModule } from 'primeng/table';
import { FxTag } from '@flxg/ui/tag';

export const deps = { TagModule: FxTag };
export { TableModule };

export function shadowed(TagModule: number): number {
  return TagModule + 1;
}

@Component({
  selector: 'app-edge-cases',
  // TODO(flxg-migration): `ToastModule` was removed from imports (no element needed, `provideFxUi()` is enough). Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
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

// TODO(flxg-migration): `ToastModule` was removed from imports (no element needed, `provideFxUi()` is enough). Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
@Component({ selector: 'app-toast-only', imports: [], template: '' })
export class ToastOnly {}
