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

export const MEMBERS: Member[] = [
  { id: 1, name: 'Ada Lovelace', team: 'Core', active: true, joined: '2024-02-01' },
  { id: 2, name: 'Alan Turing', team: 'Core', active: false, joined: '2023-06-15' },
  { id: 3, name: 'Grace Hopper', team: 'Compilers', active: true, joined: '2024-09-30' },
  { id: 4, name: 'Linus Torvalds', team: 'Kernel', active: true, joined: '2022-11-20' },
  { id: 5, name: 'Margaret Hamilton', team: 'Compilers', active: false, joined: '2025-01-08' },
  { id: 6, name: 'Dennis Ritchie', team: 'Kernel', active: true, joined: '2023-03-03' },
];
