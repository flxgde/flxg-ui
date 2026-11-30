import { Component, Inject, inject } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { FxDialogRef } from '@flxgde/ui/dialog';
import { DialogComponent } from './dialog.component';

// TODO(flxg-migration): `ConfirmationService` is not needed in `providers`: `FxConfirm` is `providedIn: 'root'`, remove the entry.
// TODO(flxg-migration): `MessageService` is not needed in `providers`: `FxToast` is `providedIn: 'root'`, remove the entry.
// TODO(flxg-migration): `DialogService` is not needed in `providers`: `FxDialog` is `providedIn: 'root'`, remove the entry.
@Component({
  selector: 'app-services',
  template: '',
  providers: [MessageService, { provide: ConfirmationService, useClass: ConfirmationService }, DialogService],
})
export class Services {
  // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
  private readonly toast = inject(MessageService);
  // TODO(flxg-migration): Replace `ConfirmationService` by `inject(FxConfirm)` in a field or constructor: `private readonly confirm = inject(FxConfirm)`.
  private readonly confirmation = inject(ConfirmationService);

  constructor(
    // TODO(flxg-migration): Replace `DialogService` by `inject(FxDialog)` in a field or constructor: `private readonly dialog = inject(FxDialog)`.
    private readonly dialogs: DialogService,
    // TODO(flxg-migration): Replace `DynamicDialogConfig` data access by `injectDialogData()` (field initializer or constructor).
    private readonly config: DynamicDialogConfig,
    private readonly ref: FxDialogRef,
    // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
    @Inject(MessageService) private readonly legacy: MessageService,
  ) {}

  save(): void {
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method.
    this.toast.add({ severity: 'success', summary: 'Saved', detail: 'Done' });
    // TODO(flxg-migration): Replace `MessageService.clear()` by `this.toast.clear()`; declare the field `private readonly toast = inject(FxToast)`.
    this.legacy.clear();
    // TODO(flxg-migration): Replace `DialogService.open(Comp, { data, header })` by `this.dialog.open(Comp, { data })`; the header lives in the component. Declare the field `private readonly dialog = inject(FxDialog)`, `inject()` throws in a method.
    this.dialogs.open(DialogComponent, { data: this.config.data, header: 'Edit' });
    this.ref.close();
    // TODO(flxg-migration): `ref.onClose.subscribe(r => …)` becomes `const r = await ref.closed` (resolves after the leave animation) or the `ref.result` signal.
    this.ref.onClose.subscribe(() => undefined);
    const alias = this.toast as MessageService;
    // TODO(flxg-migration): Replace `MessageService.clear()` by `this.toast.clear()`; declare the field `private readonly toast = inject(FxToast)`.
    alias.clear();
  }

  remove(): void {
    // TODO(flxg-migration): Replace `ConfirmationService.confirm({ accept, reject })` by `if (await this.confirm.confirm({ message, header }))`; declare the field `private readonly confirm = inject(FxConfirm)`, `inject()` throws in a method.
    this.confirmation.confirm({ message: 'Sure?', accept: () => this.save() });
    // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method.
    inject(MessageService).add({ severity: 'info', summary: 'Removed' });
    // TODO(flxg-migration): Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `this.toast.success(summary, detail)` (also `info`, `warn`, `error`); declare the field `private readonly toast = inject(FxToast)`, `inject()` throws in a method.
    inject(MessageService).add({ severity: 'info', summary: 'Removed' });
  }
}
