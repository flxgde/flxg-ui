import { FxTableColumn } from '@flxg/ui/table';

/** Demo row of the filter, selection and expansion demos. */
export interface Member {
  id: number;
  name: string;
  team: string;
  active: boolean;
  joined: string;
}

export const SELECTION_COLUMNS: FxTableColumn<Member>[] = [
  { field: 'pick', type: 'selection' },
  { field: 'name', header: 'Name', sortable: true, filter: 'text' },
  { field: 'team', header: 'Team', sortable: true },
  { field: 'actions', header: 'Actions' },
];

export const MEMBER_COLUMNS: FxTableColumn<Member>[] = [
  { field: 'name', header: 'Name' },
  { field: 'team', header: 'Team' },
];

export const EXPANSION_COLUMNS: FxTableColumn<Member>[] = [
  { field: 'toggle', type: 'expansion' },
  { field: 'name', header: 'Name', sortable: true },
  { field: 'team', header: 'Team', sortable: true },
];
