import { NgModule } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { TableModule } from 'primeng/table';

@NgModule({
  imports: [ButtonModule, TableModule, DynamicDialogModule],
  exports: [ButtonModule, TableModule, DialogModule],
})
export class SharedModule {}
