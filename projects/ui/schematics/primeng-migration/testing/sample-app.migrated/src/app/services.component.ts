import { Component, Inject, inject } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { FxDialogRef } from '@flxg/ui/dialog';
import { DialogComponent } from './dialog.component';

@Component({
  selector: 'app-services',
  template: '',
  // TODO(flxg-migration): `ConfirmationService` is not needed in `providers`: `FxConfirm` is `providedIn: 'root'`, remove the entry.
  // TODO(flxg-migration): `MessageService` is not needed in `providers`: `FxToast` is `providedIn: 'root'`, remove the entry.
  // TODO(flxg-migration): `DialogService` is not needed in `providers`: `FxDialog` is `providedIn: 'root'`, remove the entry.
  providers: [MessageService, ConfirmationService, DialogService],
})
export class Services {
  // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
  private readonly toast = inject(MessageService);
  // TODO(flxg-migration): Replace `ConfirmationService.confirm({ accept, reject })` by `if (await inject(FxConfirm).confirm({ message, header }))`.
  private readonly confirmation = inject(ConfirmationService);

  constructor(
    // TODO(flxg-migration): Replace `DialogService.open(Comp, { data, header })` by `inject(FxDialog).open(Comp, { data })`; the header lives in the component.
    private readonly dialogs: DialogService,
    // TODO(flxg-migration): Replace `DynamicDialogConfig` data access by `injectDialogData()`.
    private readonly config: DynamicDialogConfig,
    private readonly ref: FxDialogRef,
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
    @Inject(MessageService) private readonly legacy: MessageService,
  ) {}

  save(): void {
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
    this.toast.add({ severity: 'success', summary: 'Saved', detail: 'Done' });
    // TODO(flxg-migration): Replace `MessageService.clear()` by `inject(FxToast).clear()`.
    this.legacy.clear();
    // TODO(flxg-migration): Replace `DialogService.open(Comp, { data, header })` by `inject(FxDialog).open(Comp, { data })`; the header lives in the component.
    this.dialogs.open(DialogComponent, { data: this.config.data, header: 'Edit' });
    this.ref.close();
  }

  remove(): void {
    // TODO(flxg-migration): Replace `ConfirmationService.confirm({ accept, reject })` by `if (await inject(FxConfirm).confirm({ message, header }))`.
    this.confirmation.confirm({ message: 'Sure?', accept: () => this.save() });
    // TODO(flxg-migration): Replace `MessageService.add({ severity, summary, detail })` by `inject(FxToast).success(summary, detail)`.
    inject(MessageService).add({ severity: 'info', summary: 'Removed' });
  }
}
