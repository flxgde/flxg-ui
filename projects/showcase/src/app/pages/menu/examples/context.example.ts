import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxContextMenuTrigger, FxMenu, FxMenuItem, FxMenuItemCommandEvent } from '@flxg/ui/menu';
import { FxToast } from '@flxg/ui/toast';

@Component({
  selector: 'sc-menu-context-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMenu, FxContextMenuTrigger],
  template: `
    <div
      tabindex="0"
      class="rounded-fx border border-fx-border p-6 text-center text-sm text-fx-fg-muted outline-none focus-visible:ring-2 focus-visible:ring-fx-primary"
      [fxContextMenuTrigger]="menu"
    >
      Right click here, or focus and press Shift+F10
    </div>
    <fx-menu #menu [items]="items" />
  `,
})
export class MenuContextExample {
  private readonly toast = inject(FxToast);

  private readonly run = ({ item }: FxMenuItemCommandEvent) =>
    this.toast.info(`${item.label} clicked`);

  protected readonly items: FxMenuItem[] = [
    { label: 'Open', command: this.run },
    {
      label: 'Share',
      items: [
        { label: 'Copy link', command: this.run },
        { label: 'Email', command: this.run },
      ],
    },
    { separator: true },
    { label: 'Delete', danger: true, command: this.run },
  ];
}
