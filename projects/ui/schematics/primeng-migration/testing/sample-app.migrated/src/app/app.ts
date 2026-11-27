import { Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FX_CARD } from '@flxg/ui/card';
import { FxInput } from '@flxg/ui/input';
import { FX_TABLE } from '@flxg/ui/table';
// TODO(flxg-migration): Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`).
// TODO(flxg-migration): Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`.
import { MessageService, SelectItem } from 'primeng/api';
import { FxMenuItem } from '@flxg/ui/menu';
// TODO(flxg-migration): `Ripple` has no @flxg/ui mapping, migrate it by hand (docs/MIGRATION.md).
import { Ripple } from 'primeng/ripple';

@Component({
  selector: 'app-root',
  // TODO(flxg-migration): `ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template.
  imports: [FxButton, FX_CARD, FxInput, FX_TABLE, Ripple],
  templateUrl: './app.html',
})
export class App {
  crumbs: FxMenuItem[] = [{ label: 'Home' }];
  options: SelectItem[] = [];

  // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
  constructor(private readonly messages: MessageService) {}
}
