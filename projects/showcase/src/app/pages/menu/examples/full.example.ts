import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxMenu, FxMenuItem, FxMenuTrigger } from '@flxg/ui/menu';
import { FxToast } from '@flxg/ui/toast';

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
