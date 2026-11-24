import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxMenu, FxMenuItem, FxMenuTrigger } from '@flxg/ui/menu';
import { FxToast } from '@flxg/ui/toast';
import { SC_DOC } from '../../shared';
import { MENU_API, MENU_CODE } from './menu-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxMenu, FxMenuTrigger],
  templateUrl: './menu-page.html',
})
export default class MenuPage {
  private readonly toast = inject(FxToast);
  protected readonly code = MENU_CODE;
  protected readonly api = MENU_API;

  protected readonly simple: FxMenuItem[] = [
    { label: 'Edit', command: () => this.toast.info('Edit') },
    { label: 'Duplicate', command: () => this.toast.info('Duplicate') },
    { label: 'Share', command: () => this.toast.info('Share') },
  ];

  protected readonly full: FxMenuItem[] = [
    { label: 'Edit', command: () => this.toast.info('Edit') },
    { label: 'Export', disabled: true },
    { separator: true },
    { label: 'Delete', danger: true, command: () => this.toast.error('Deleted') },
  ];
}
