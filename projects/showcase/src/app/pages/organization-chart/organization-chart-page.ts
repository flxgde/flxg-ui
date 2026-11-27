import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { OrganizationChartPlainExample } from './examples/plain.example';
import { OrganizationChartTeamExample } from './examples/team.example';
import { ORGANIZATION_CHART_API } from './organization-chart-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, OrganizationChartTeamExample, OrganizationChartPlainExample],
  templateUrl: './organization-chart-page.html',
})
export default class OrganizationChartPage {
  protected readonly api = ORGANIZATION_CHART_API;
}
