import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTreeNode } from '@flxg/ui';
import { FxOrganizationChart } from '@flxg/ui/organization-chart';

@Component({
  selector: 'sc-organization-chart-plain-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxOrganizationChart],
  template: `<fx-organization-chart aria-label="Company structure" [value]="company" />`,
})
export class OrganizationChartPlainExample {
  protected readonly company: FxTreeNode[] = [
    {
      label: 'Company',
      children: [
        { label: 'Sales', children: [{ label: 'EMEA' }, { label: 'Americas' }] },
        { label: 'Product' },
        { label: 'Support', children: [{ label: 'Tier 1' }, { label: 'Tier 2' }] },
      ],
    },
  ];
}
