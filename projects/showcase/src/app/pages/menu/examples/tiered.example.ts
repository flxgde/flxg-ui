import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxMenu, FxMenuItem, FxMenuItemCommandEvent, FxMenuTrigger } from '@flxgde/ui/menu';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-menu-tiered-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxMenu, FxMenuTrigger],
  template: `
    <button fxButton variant="outlined" [fxMenuTrigger]="menu">File ▾</button>
    <fx-menu #menu tiered [items]="items" />
  `,
})
export class MenuTieredExample {
  private readonly toast = inject(FxToast);

  private readonly run = ({ item }: FxMenuItemCommandEvent) =>
    this.toast.info(`${item.label} clicked`);

  protected readonly items: FxMenuItem[] = [
    { label: 'New', command: this.run },
    {
      label: 'Export',
      items: [
        { label: 'PDF', command: this.run },
        {
          label: 'Image',
          items: [
            { label: 'PNG', command: this.run },
            { label: 'SVG', command: this.run },
          ],
        },
        { label: 'Locked', disabled: true },
      ],
    },
    { separator: true },
    { label: 'Quit', danger: true, command: this.run },
  ];
}
