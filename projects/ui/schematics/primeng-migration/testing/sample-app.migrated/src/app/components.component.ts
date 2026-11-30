import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxAvatar } from '@flxgde/ui/avatar';
import { FX_BADGE } from '@flxgde/ui/badge';
import { FxButton } from '@flxgde/ui/button';
import { FX_CARD } from '@flxgde/ui/card';
import { FxChip } from '@flxgde/ui/chip';
import { FX_DATEPICKER } from '@flxgde/ui/datepicker';
import { FxDivider } from '@flxgde/ui/divider';
import { FX_DIALOG } from '@flxgde/ui/dialog';
import { FX_DRAWER } from '@flxgde/ui/drawer';
import { FX_FIELD } from '@flxgde/ui/field';
import { FX_INPLACE } from '@flxgde/ui/inplace';
import { FxInput } from '@flxgde/ui/input';
import { FX_LISTBOX } from '@flxgde/ui/listbox';
import { FX_MENU, type FxMenuItem } from '@flxgde/ui/menu';
import { FxMeterGroup } from '@flxgde/ui/meter-group';
import { FxMultiSelect } from '@flxgde/ui/multiselect';
import { FX_ORGANIZATION_CHART } from '@flxgde/ui/organization-chart';
import { FX_PANEL } from '@flxgde/ui/panel';
import { FX_POPOVER } from '@flxgde/ui/popover';
import { FxProgressbar } from '@flxgde/ui/progressbar';
import { FxSelectButton } from '@flxgde/ui/select-button';
import { FX_SELECT } from '@flxgde/ui/select';
import { FxSkeleton } from '@flxgde/ui/skeleton';
import { FX_STEPPER } from '@flxgde/ui/stepper';
import { FX_TABLE } from '@flxgde/ui/table';
import { FX_TABS } from '@flxgde/ui/tabs';
import { FX_TIMELINE } from '@flxgde/ui/timeline';
import { FxToggle } from '@flxgde/ui/toggle';
import { FxTooltip } from '@flxgde/ui/tooltip';
import { FX_TREE } from '@flxgde/ui/tree';
import { FX_TREE_SELECT } from '@flxgde/ui/tree-select';
import { FX_TREE_TABLE } from '@flxgde/ui/tree-table';
import type { FxTreeNode } from '@flxgde/ui';

@Component({
  selector: 'app-components',
  imports: [
    FormsModule,
    FxAvatar,
    FX_BADGE,
    FxButton,
    FX_CARD,
    FxChip,
    FX_DATEPICKER,
    FxDivider,
    FX_DIALOG,
    FX_DRAWER,
    FX_FIELD,
    FX_INPLACE,
    FxInput,
    FX_LISTBOX,
    FX_MENU,
    FxMeterGroup,
    FxMultiSelect,
    FX_ORGANIZATION_CHART,
    FX_PANEL,
    FX_POPOVER,
    FxProgressbar,
    FxSelectButton,
    FX_SELECT,
    FxSkeleton,
    FX_STEPPER,
    FX_TABLE,
    FX_TABS,
    FX_TIMELINE,
    FxToggle,
    FxTooltip,
    FX_TREE,
    FX_TREE_SELECT,
    FX_TREE_TABLE,
  ],
  templateUrl: './components.html',
})
export class Components {
  items: FxMenuItem[] = [{ label: 'Edit' }];
  nodes: FxTreeNode[] = [];
  options = [{ name: 'A', code: 'a' }];
  teams = this.options;
  selected: string | null = null;
  chosen: string[] = [];
  active = false;
  collapsed = false;
  drawer = false;
  blocked = false;
  tab = 'a';
  step = 1;
  mode = 'x';
  on = false;
  rows: unknown[] = [];
  total = 0;
  load(event: unknown): void {
    void event;
  }
}
