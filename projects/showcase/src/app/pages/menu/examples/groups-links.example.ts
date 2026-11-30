import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxMenu, FxMenuItem, FxMenuTrigger } from '@flxgde/ui/menu';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-menu-groups-links-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxMenu, FxMenuTrigger],
  template: `
    <button fxButton variant="outlined" [fxMenuTrigger]="menu">Account ▾</button>
    <fx-menu #menu [items]="items" />
  `,
})
export class MenuGroupsLinksExample {
  private readonly toast = inject(FxToast);

  protected readonly items: FxMenuItem[] = [
    {
      label: 'Navigate',
      items: [
        { label: 'Buttons (router link)', icon: 'pi pi-home', routerLink: '/button' },
        { label: 'Angular docs (new tab)', url: 'https://angular.dev', target: '_blank' },
      ],
    },
    { separator: true },
    {
      label: 'Account',
      items: [
        {
          label: 'Sign out',
          danger: true,
          command: ({ item }) => this.toast.info(`${item.label} clicked`),
        },
        { label: 'Admin tools', visible: false },
      ],
    },
  ];
}
