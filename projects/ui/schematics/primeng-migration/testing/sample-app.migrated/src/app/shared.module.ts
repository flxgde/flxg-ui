import { NgModule } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxDialogModule } from '@flxgde/ui/dialog';
import { FxTableModule } from '@flxgde/ui/table';

// TODO(flxg-migration): `DynamicDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; open dialogs with `FxDialog`.
@NgModule({
  imports: [FxButton, FxTableModule],
  exports: [FxButton, FxTableModule, FxDialogModule],
})
export class SharedModule {}
