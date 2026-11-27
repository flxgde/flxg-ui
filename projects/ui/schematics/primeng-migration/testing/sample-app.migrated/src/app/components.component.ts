import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxAvatar } from '@flxg/ui/avatar';
import { FX_BADGE } from '@flxg/ui/badge';
import { FxButton } from '@flxg/ui/button';
import { FX_CARD } from '@flxg/ui/card';
import { FxChip } from '@flxg/ui/chip';
import { FX_DATEPICKER } from '@flxg/ui/datepicker';
import { FxDivider } from '@flxg/ui/divider';
import { FX_DIALOG } from '@flxg/ui/dialog';
import { FX_DRAWER } from '@flxg/ui/drawer';
import { FX_FIELD } from '@flxg/ui/field';
import { FX_INPLACE } from '@flxg/ui/inplace';
import { FxInput } from '@flxg/ui/input';
import { FX_LISTBOX } from '@flxg/ui/listbox';
import { FX_MENU, type FxMenuItem } from '@flxg/ui/menu';
import { FxMeterGroup } from '@flxg/ui/meter-group';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { FX_ORGANIZATION_CHART } from '@flxg/ui/organization-chart';
import { FX_PANEL } from '@flxg/ui/panel';
import { FX_POPOVER } from '@flxg/ui/popover';
import { FxProgressbar } from '@flxg/ui/progressbar';
import { FxSelectButton } from '@flxg/ui/select-button';
import { FX_SELECT } from '@flxg/ui/select';
import { FxSkeleton } from '@flxg/ui/skeleton';
import { FX_STEPPER } from '@flxg/ui/stepper';
import { FX_TABLE } from '@flxg/ui/table';
import { FX_TABS } from '@flxg/ui/tabs';
import { FX_TIMELINE } from '@flxg/ui/timeline';
import { FxToggle } from '@flxg/ui/toggle';
import { FxTooltip } from '@flxg/ui/tooltip';
import { FX_TREE } from '@flxg/ui/tree';
import { FX_TREE_SELECT } from '@flxg/ui/tree-select';
import { FX_TREE_TABLE } from '@flxg/ui/tree-table';
import type { FxTreeNode } from '@flxg/ui';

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
