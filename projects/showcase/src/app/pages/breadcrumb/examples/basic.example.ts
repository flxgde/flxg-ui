import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxBreadcrumb, FxBreadcrumbItem } from '@flxgde/ui/breadcrumb';

// The app needs provideRouter() because router items use RouterLink.
@Component({
  selector: 'sc-breadcrumb-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBreadcrumb],
  template: ` <fx-breadcrumb [home]="home" [model]="model" /> `,
})
export class BreadcrumbBasicExample {
  protected readonly home: FxBreadcrumbItem = { label: 'Home', routerLink: '/getting-started' };
  protected readonly model: FxBreadcrumbItem[] = [
    { label: 'Components', routerLink: '/button' },
    { label: 'Breadcrumb' },
  ];
}
