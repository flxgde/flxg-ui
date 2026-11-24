import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxTableFilterTemplate } from './table-filter-template';
import { FxTableState } from './table-state';

interface Row {
  name: string;
  team: string;
  active: boolean;
}

@Component({
  imports: [FxTable, FxTableFilterTemplate],
  template: `
    <fx-table
      [value]="rows"
      [columns]="columns"
      [(state)]="state"
      [(filterPanelOpen)]="open"
      [filterDisplay]="display()"
    >
      <ng-template fxFilter="team" let-value let-filter="filter">
        <button id="pick" (click)="filter(value === 'x' ? null : 'x')">pick</button>
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows: Row[] = [
    { name: 'Ada', team: 'x', active: true },
    { name: 'Alan', team: 'y', active: false },
    { name: 'Anna', team: 'x', active: true },
    { name: 'Bob', team: 'x', active: false },
  ];
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name', filter: 'text' },
    { field: 'team', header: 'Team', filter: 'custom' },
    { field: 'active', header: 'Active', filter: 'boolean' },
  ];
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly open = signal(false);
  readonly display = signal<'menu' | 'panel'>('panel');
}

async function mount(display: 'menu' | 'panel' = 'panel') {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.display.set(display);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const q = <E extends HTMLElement>(selector: string) => root.querySelector<E>(selector)!;
  const names = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelector('td')!.textContent!.trim(),
    );
  const toggle = () => q<HTMLButtonElement>('fx-table-filter-toggle button');
  const panel = () => root.querySelector<HTMLElement>('fx-table-filter-panel');
  const button = (text: string) =>
    Array.from(panel()!.querySelectorAll('button')).find((b) => b.textContent!.includes(text))!;
  const click = async (el: Element) => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await stable();
  };
  return { host: fixture.componentInstance, root, q, names, toggle, panel, button, click, stable };
}

describe('FxTable filter panel', () => {
  it('lists the configured filters, filters live and counts results and active filters', async () => {
    const t = await mount();
    expect(t.panel()).toBeNull();
    await t.click(t.toggle());
    expect(t.host.open()).toBe(true);
    expect(t.panel()!.getAttribute('role')).toBe('region');
    const sections = Array.from(t.panel()!.querySelectorAll('span.font-medium')).map((s) =>
      s.textContent!.trim(),
    );
    expect(sections).toEqual(['Name', 'Team', 'Active']);
    expect(t.button('Show').textContent).toContain('Show 4 results');
    expect(t.button('Clear all').disabled).toBe(true);

    const input = t.panel()!.querySelector('input')!;
    input.value = 'an';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await t.stable();
    expect(t.names()).toEqual(['Alan', 'Anna']);
    expect(t.button('Show').textContent).toContain('Show 2 results');
    expect(t.toggle().textContent).toContain('1');
    expect(t.toggle().textContent).toContain('1 active filters');

    await t.click(t.panel()!.querySelector('#pick')!);
    expect(t.host.state()?.filters).toEqual({ name: 'an', team: 'x' });
    expect(t.names()).toEqual(['Anna']);

    await t.click(t.button('Clear all'));
    expect(t.host.state()?.filters).toEqual({});
    expect(t.names().length).toBe(4);
    expect(t.button('Clear all').disabled).toBe(true);
  });

  it('hides the header funnels in panel mode only', async () => {
    const panelMode = await mount('panel');
    expect(panelMode.root.querySelectorAll('th fx-table-column-filter').length).toBe(0);
    const menuMode = await mount('menu');
    expect(menuMode.root.querySelectorAll('th fx-table-column-filter').length).toBe(3);
  });

  it('toggle exposes aria-expanded; Escape closes the panel and returns focus to the toggle', async () => {
    const t = await mount();
    expect(t.toggle().getAttribute('aria-expanded')).toBe('false');
    await t.click(t.toggle());
    expect(t.toggle().getAttribute('aria-expanded')).toBe('true');
    expect(t.toggle().getAttribute('aria-controls')).toBe(t.panel()!.id);

    const input = t.panel()!.querySelector('input')!;
    input.focus();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await t.stable();
    expect(t.panel()).toBeNull();
    expect(t.toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(t.toggle());
  });
});
