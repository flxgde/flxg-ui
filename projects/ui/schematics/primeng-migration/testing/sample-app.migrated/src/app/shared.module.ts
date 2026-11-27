import { NgModule } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxDialogModule } from '@flxg/ui/dialog';
import { FxTableModule } from '@flxg/ui/table';

@NgModule({
  // TODO(flxg-migration): `DynamicDialogModule` was removed from imports (no element needed, `provideFxUi()` is enough). Replace `DialogService.open(Comp, { data, header })` by `inject(FxDialog).open(Comp, { data })`; the header lives in the component.
  imports: [FxButton, FxTableModule],
  exports: [FxButton, FxTableModule, FxDialogModule],
})
export class SharedModule {}
