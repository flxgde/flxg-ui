import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBreadcrumb, FxBreadcrumbItem } from '@flxg/ui/breadcrumb';

// The app needs provideRouter() because router items use RouterLink.
@Component({
  selector: 'sc-breadcrumb-items-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBreadcrumb],
  template: `
    <div class="flex flex-col gap-2">
      <fx-breadcrumb [model]="modelWithCommand" />
      <p class="m-0 text-sm text-fx-fg-muted">Last command: {{ clicked() }}</p>
    </div>
  `,
})
export class BreadcrumbItemsExample {
  protected readonly clicked = signal('nothing yet');
  protected readonly modelWithCommand: FxBreadcrumbItem[] = [
    { label: 'Orders', command: () => this.clicked.set('Orders') },
    { label: 'Docs', url: 'https://angular.dev', target: '_blank' },
    { label: 'Archive', disabled: true },
    { label: 'Order 42' },
  ];
}
