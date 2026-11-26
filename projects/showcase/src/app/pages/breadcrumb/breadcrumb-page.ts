import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBreadcrumb, FxBreadcrumbItem } from '@flxg/ui/breadcrumb';
import { SC_DOC } from '../../shared';
import { BREADCRUMB_API, BREADCRUMB_CODE } from './breadcrumb-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxBreadcrumb],
  templateUrl: './breadcrumb-page.html',
})
export default class BreadcrumbPage {
  protected readonly home: FxBreadcrumbItem = { label: 'Home', routerLink: '/getting-started' };
  protected readonly model: FxBreadcrumbItem[] = [
    { label: 'Components', routerLink: '/button' },
    { label: 'Breadcrumb' },
  ];

  protected readonly clicked = signal('nothing yet');
  protected readonly modelWithCommand: FxBreadcrumbItem[] = [
    { label: 'Orders', command: () => this.clicked.set('Orders') },
    { label: 'Docs', url: 'https://angular.dev', target: '_blank' },
    { label: 'Archive', disabled: true },
    { label: 'Order 42' },
  ];

  protected readonly code = BREADCRUMB_CODE;
  protected readonly api = BREADCRUMB_API;
}
