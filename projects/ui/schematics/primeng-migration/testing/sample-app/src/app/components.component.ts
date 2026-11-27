import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';
import { DatePickerModule } from 'primeng/datepicker';
import { DividerModule } from 'primeng/divider';
import { DialogModule } from 'primeng/dialog';
import { DrawerModule } from 'primeng/drawer';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IftaLabelModule } from 'primeng/iftalabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InplaceModule } from 'primeng/inplace';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { ListboxModule } from 'primeng/listbox';
import { MenuModule } from 'primeng/menu';
import { MeterGroupModule } from 'primeng/metergroup';
import { MultiSelectModule } from 'primeng/multiselect';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { PanelModule } from 'primeng/panel';
import { PopoverModule } from 'primeng/popover';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { StepperModule } from 'primeng/stepper';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TimelineModule } from 'primeng/timeline';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { TreeModule } from 'primeng/tree';
import { TreeSelectModule } from 'primeng/treeselect';
import { TreeTableModule } from 'primeng/treetable';
import type { MenuItem, TreeNode } from 'primeng/api';

@Component({
  selector: 'app-components',
  imports: [
    FormsModule,
    AvatarModule,
    BadgeModule,
    ButtonModule,
    CardModule,
    ChipModule,
    DatePickerModule,
    DividerModule,
    DialogModule,
    DrawerModule,
    FloatLabelModule,
    IftaLabelModule,
    IconFieldModule,
    InplaceModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputIconModule,
    InputTextModule,
    ListboxModule,
    MenuModule,
    MeterGroupModule,
    MultiSelectModule,
    OrganizationChartModule,
    OverlayBadgeModule,
    PanelModule,
    PopoverModule,
    ProgressBarModule,
    SelectButtonModule,
    SelectModule,
    SkeletonModule,
    StepperModule,
    TableModule,
    TabsModule,
    TimelineModule,
    ToggleSwitchModule,
    TooltipModule,
    TreeModule,
    TreeSelectModule,
    TreeTableModule,
  ],
  templateUrl: './components.html',
})
export class Components {
  items: MenuItem[] = [{ label: 'Edit' }];
  nodes: TreeNode[] = [];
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
