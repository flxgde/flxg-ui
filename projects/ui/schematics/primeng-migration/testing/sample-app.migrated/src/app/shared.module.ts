import { NgModule } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxDialogModule } from '@flxg/ui/dialog';
import { FxTableModule } from '@flxg/ui/table';

@NgModule({
  // TODO(flxg-migration): `DynamicDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; open dialogs with `FxDialog`.
  imports: [FxButton, FxTableModule],
  exports: [FxButton, FxTableModule, FxDialogModule],
})
export class SharedModule {}
