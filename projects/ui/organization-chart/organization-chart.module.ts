import { NgModule } from '@angular/core';
import { FxTreeNodeTemplate } from '@flxgde/ui/tree';
import { FxOrganizationChart } from './organization-chart';

/**
 * All template-facing organization chart declarables as one standalone import
 * (the node template `fxTreeNode` comes from `@flxgde/ui/tree`).
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_ORGANIZATION_CHART] })
 * ```
 */
export const FX_ORGANIZATION_CHART = [FxOrganizationChart, FxTreeNodeTemplate] as const;

/** NgModule form of `FX_ORGANIZATION_CHART` (PrimeNG migration: `OrganizationChartModule` becomes `FxOrganizationChartModule`). */
@NgModule({ imports: [...FX_ORGANIZATION_CHART], exports: [...FX_ORGANIZATION_CHART] })
export class FxOrganizationChartModule {}
