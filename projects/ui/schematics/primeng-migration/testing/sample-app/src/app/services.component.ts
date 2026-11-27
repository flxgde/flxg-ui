import { Component, Inject, inject } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DialogComponent } from './dialog.component';

@Component({
  selector: 'app-services',
  template: '',
  providers: [MessageService, { provide: ConfirmationService, useClass: ConfirmationService }, DialogService],
})
export class Services {
  private readonly toast = inject(MessageService);
  private readonly confirmation = inject(ConfirmationService);

  constructor(
    private readonly dialogs: DialogService,
    private readonly config: DynamicDialogConfig,
    private readonly ref: DynamicDialogRef,
    @Inject(MessageService) private readonly legacy: MessageService,
  ) {}

  save(): void {
    this.toast.add({ severity: 'success', summary: 'Saved', detail: 'Done' });
    this.legacy.clear();
    this.dialogs.open(DialogComponent, { data: this.config.data, header: 'Edit' });
    this.ref.close();
    this.ref.onClose.subscribe(() => undefined);
    const alias = this.toast as MessageService;
    alias.clear();
  }

  remove(): void {
    this.confirmation.confirm({ message: 'Sure?', accept: () => this.save() });
    inject(MessageService).add({ severity: 'info', summary: 'Removed' });
    inject(MessageService).add({ severity: 'info', summary: 'Removed' });
  }
}
