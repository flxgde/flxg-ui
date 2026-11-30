import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxMenu, FxMenuItem, FxMenuTrigger } from '@flxgde/ui/menu';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-menu-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxMenu, FxMenuTrigger],
  template: `
    <button fxButton variant="outlined" [fxMenuTrigger]="actions">Actions ▾</button>
    <fx-menu #actions [items]="items" />
  `,
})
export class MenuBasicExample {
  private readonly toast = inject(FxToast);

  protected readonly items: FxMenuItem[] = [
    { label: 'Edit', command: () => this.toast.info('Edit') },
    { label: 'Duplicate', command: () => this.toast.info('Duplicate') },
    { label: 'Share', command: () => this.toast.info('Share') },
  ];
}
