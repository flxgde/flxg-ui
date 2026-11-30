import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxMenu, FxMenuItem, FxMenuTrigger } from '@flxgde/ui/menu';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-menu-full-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxMenu, FxMenuTrigger],
  template: `
    <button
      fxButton
      iconOnly
      variant="text"
      severity="secondary"
      aria-label="More"
      [fxMenuTrigger]="more"
      menuPosition="bottom-end"
    >
      ⋯
    </button>
    <fx-menu #more [items]="items" />
  `,
})
export class MenuFullExample {
  private readonly toast = inject(FxToast);

  protected readonly items: FxMenuItem[] = [
    { label: 'Edit', command: () => this.toast.info('Edit') },
    { label: 'Export', disabled: true },
    { separator: true },
    { label: 'Delete', danger: true, command: () => this.toast.error('Deleted') },
  ];
}
