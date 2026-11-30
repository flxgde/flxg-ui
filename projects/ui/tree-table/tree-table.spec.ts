import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeTable } from './tree-table';
import { FxTreeTableColumn } from './tree-table-column';

@Component({
  imports: [FxTreeTable],
  template: `
    <fx-tree-table
      [value]="nodes"
      [columns]="columns"
      [(expandedKeys)]="expanded"
      [(selection)]="selection"
      [selectionMode]="mode()"
      aria-label="Files"
      (nodeExpand)="events.push('expand:' + $event.node.key)"
      (nodeCollapse)="events.push('collapse:' + $event.node.key)"
    />
  `,
})
class Host {
  readonly mode = signal<'single' | 'checkbox'>('checkbox');
  readonly expanded = signal<Record<string, boolean>>({});
  readonly selection = signal<FxTreeNode | FxTreeNode[] | null>(null);
  readonly events: string[] = [];
  readonly columns: FxTreeTableColumn[] = [
    { field: 'name', header: 'Name' },
    { field: 'size', header: 'Size' },
  ];
  readonly nodes: FxTreeNode[] = [
    {
      key: 'docs',
      data: { name: 'Docs', size: '2 MB' },
      children: [
        { key: 'a', data: { name: 'a.txt', size: '1 MB' } },
        { key: 'b', data: { name: 'b.txt', size: '1 MB' } },
      ],
    },
    { key: 'readme', data: { name: 'README', size: '1 KB' } },
  ];
}

@Component({
  imports: [FxTreeTable],
  template: `<fx-tree-table [value]="nodes" [columns]="columns" [(expandedKeys)]="expanded" />`,
})
class SiblingsHost {
  readonly expanded = signal<Record<string, boolean>>({});
  readonly columns: FxTreeTableColumn[] = [{ field: 'name', header: 'Name' }];
  readonly nodes: FxTreeNode[] = ['a', 'b', 'c'].map((key) => ({
    key,
    data: { name: key },
    children: [{ key: key + '1', data: { name: key + '1' } }],
  }));
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const rows = () => Array.from(root.querySelectorAll<HTMLElement>('tbody tr'));
  const names = () => rows().map((r) => r.querySelector('td')!.textContent!.trim());
  return { host: fixture.componentInstance, root, stable, rows, names };
}

function press(el: HTMLElement, key: string) {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('FxTreeTable', () => {
  it('shows child rows only when expanded and sets the treegrid ARIA attributes', async () => {
    const t = await mount();
    expect(t.names()).toEqual(['Docs', 'README']);
    expect(t.rows()[0].getAttribute('aria-expanded')).toBe('false');

    t.host.expanded.set({ docs: true });
    await t.stable();
    expect(t.names()).toEqual(['Docs', 'a.txt', 'b.txt', 'README']);
    const child = t.rows()[1];
    expect(child.getAttribute('aria-level')).toBe('2');
    expect(child.getAttribute('aria-posinset')).toBe('1');
    expect(child.getAttribute('aria-setsize')).toBe('2');
    expect(child.hasAttribute('aria-expanded')).toBe(false);
  });

  it('expands with Right (then moves to the first child) and collapses with Left (parent)', async () => {
    const t = await mount();
    t.rows()[0].focus();
    press(t.rows()[0], 'ArrowRight');
    await t.stable();
    expect(t.host.expanded()).toEqual({ docs: true });
    expect(t.host.events).toEqual(['expand:docs']);

    press(t.rows()[0], 'ArrowRight');
    await t.stable();
    expect(document.activeElement).toBe(t.rows()[1]);

    press(t.rows()[1], 'ArrowLeft');
    await t.stable();
    expect(document.activeElement).toBe(t.rows()[0]);
    press(t.rows()[0], 'ArrowLeft');
    await t.stable();
    expect(t.names()).toEqual(['Docs', 'README']);
    expect(t.host.events).toEqual(['expand:docs', 'collapse:docs']);
  });

  it('checks all children through the parent checkbox and shows a partial parent', async () => {
    const t = await mount();
    t.host.expanded.set({ docs: true });
    await t.stable();
    const box = (i: number) => t.rows()[i].querySelector<HTMLInputElement>('input')!;

    box(0).click();
    await t.stable();
    expect((t.host.selection() as FxTreeNode[]).map((n) => n.key)).toEqual(['docs', 'a', 'b']);
    expect(box(1).checked).toBe(true);

    box(1).click();
    await t.stable();
    expect((t.host.selection() as FxTreeNode[]).map((n) => n.key)).toEqual(['b']);
    expect(box(0).indeterminate).toBe(true);
  });

  it('keeps one tab stop in checkbox mode: arrows work from the checkbox, which is not tabbable', async () => {
    const t = await mount();
    const box = t.rows()[0].querySelector<HTMLInputElement>('input')!;
    expect(box.tabIndex).toBe(-1);
    expect(box.getAttribute('aria-label')).toBe('Select row: Docs');

    box.click();
    box.focus();
    press(box, 'ArrowDown');
    await t.stable();
    expect(document.activeElement).toBe(t.rows()[1]);
  });

  it('selects a row on click in single mode', async () => {
    const t = await mount();
    t.host.mode.set('single');
    await t.stable();
    t.rows()[1].click();
    await t.stable();
    expect((t.host.selection() as FxTreeNode).key).toBe('readme');
    expect(t.rows()[1].getAttribute('aria-selected')).toBe('true');
  });

  it('expands all collapsed siblings of the focused row with *', async () => {
    const fixture = TestBed.createComponent(SiblingsHost);
    await fixture.whenStable();
    const rows = () =>
      fixture.nativeElement.querySelectorAll('tbody tr') as NodeListOf<HTMLElement>;
    rows()[1].focus();
    press(rows()[1], '*');
    await fixture.whenStable();
    await fixture.whenStable();
    expect(fixture.componentInstance.expanded()).toEqual({ a: true, b: true, c: true });
    expect(document.activeElement).toBe(rows()[2]);
  });
});
