import { Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FX_CARD } from '@flxgde/ui/card';
import { FxInput } from '@flxgde/ui/input';
import { FX_TABLE } from '@flxgde/ui/table';
// TODO(flxg-migration): Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxgde/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`).
// TODO(flxg-migration): Replace `SelectItem` by `FxOptionItem` (`@flxgde/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`.
import { MessageService, SelectItem } from 'primeng/api';
import { FxMenuItem } from '@flxgde/ui/menu';
// TODO(flxg-migration): `Ripple` has no @flxgde/ui mapping, migrate it by hand (docs/MIGRATION.md).
import { Ripple } from 'primeng/ripple';

// TODO(flxg-migration): `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template.
@Component({
  selector: 'app-root',
  imports: [FxButton, FX_CARD, FxInput, FX_TABLE, Ripple],
  templateUrl: './app.html',
})
export class App {
  crumbs: FxMenuItem[] = [{ label: 'Home' }];
  options: SelectItem[] = [];

  // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
  constructor(private readonly messages: MessageService) {}
}
