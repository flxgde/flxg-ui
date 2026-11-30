import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxSelect } from '@flxgde/ui/select';
import { FxTable } from './table';
import { FxTableFilter } from './table-filter-button';
import { FxTableFilterTemplate } from './table-filter-template';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxTableRowTemplate } from './table-row-template';

@Component({
  imports: [
    FxTable,
    FxTableFilter,
    FxTableFilterTemplate,
    FxTableHeaderTemplate,
    FxTableRowTemplate,
    FxSelect,
  ],
  template: `
    <fx-table [value]="rows" filterDisplay="panel" [(filterPanelOpen)]="open">
      <ng-template fxTableHeader>
        <tr>
          <th>Name <fx-table-filter field="name" header="Person" /></th>
          <th>Team <fx-table-filter field="team" type="custom" header="Group" /></th>
        </tr>
      </ng-template>
      <ng-template fxTableRow let-row>
        <tr>
          <td>{{ row.name }}</td>
          <td>{{ row.team }}</td>
        </tr>
      </ng-template>
      <ng-template fxFilter="team" let-value let-filter="filter">
        <fx-select
          [options]="teams"
          [value]="value"
          aria-label="Team"
          (valueChange)="filter($event)"
        />
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows = [
    { name: 'Ada', team: 'x' },
    { name: 'Bob', team: 'y' },
  ];
  readonly teams = ['x', 'y'];
  open = false;
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  return { root, stable };
}

const press = (element: Element, key: string, keyCode: number) =>
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }),
  );

describe('FxTable filter panel in template mode', () => {
  it('lists the fx-table-filter blocks in the panel and renders nothing inline', async () => {
    const t = await mount();
    expect(t.root.querySelectorAll('th fx-table-column-filter').length).toBe(0);
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();
    const text = t.root.querySelector('fx-table-filter-panel')!.textContent!;
    expect(text).toContain('Person');
    expect(text).toContain('Group');
  });

  it('Escape closes an open select first and the panel only with the second press', async () => {
    const t = await mount();
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();
    const trigger = t.root.querySelector<HTMLElement>('fx-table-filter-panel [role=combobox]')!;
    trigger.focus();
    press(trigger, 'ArrowDown', 40);
    await t.stable();
    expect(document.querySelector('.cdk-overlay-container [role=option]')).not.toBeNull();

    press(trigger, 'Escape', 27);
    await t.stable();
    expect(document.querySelector('.cdk-overlay-container [role=option]')).toBeNull();
    expect(t.root.querySelector('fx-table-filter-panel')).not.toBeNull();

    press(trigger, 'Escape', 27);
    await t.stable();
    expect(t.root.querySelector('fx-table-filter-panel')).toBeNull();
  });
});
