import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTreeNode } from '@flxg/ui';
import { FxTree } from './tree';
import { FxTreeSelection, FxTreeSelectionMode } from './tree.types';

@Component({
  imports: [FxTree],
  template: `
    <fx-tree
      aria-label="Files"
      [value]="nodes()"
      [selectionMode]="mode()"
      [filter]="true"
      [(selection)]="selection"
      [(expandedKeys)]="expanded"
      (nodeExpand)="events.push('expand:' + $event.node.label)"
      (nodeCollapse)="events.push('collapse:' + $event.node.label)"
    />
  `,
})
class Host {
  readonly nodes = signal<FxTreeNode[]>([
    {
      key: 'docs',
      label: 'Documents',
      children: [
        { key: 'cv', label: 'CV' },
        { key: 'letter', label: 'Letter' },
      ],
    },
    { key: 'music', label: 'Music', children: [{ key: 'song', label: 'Song' }] },
    { key: 'lazy', label: 'Lazy', leaf: false },
    { key: 'locked', label: 'Locked', selectable: false },
  ]);
  readonly mode = signal<FxTreeSelectionMode | undefined>(undefined);
  readonly selection = signal<FxTreeSelection>(undefined);
  readonly expanded = signal<Record<string, boolean>>({});
  readonly events: string[] = [];
}

describe('FxTree', () => {
  async function setup(mode?: FxTreeSelectionMode) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.mode.set(mode);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const rows = () => Array.from(root.querySelectorAll<HTMLElement>('[role=treeitem]'));
    const labels = () => rows().map((r) => r.textContent!.trim());
    const row = (label: string) => rows().find((r) => r.textContent!.trim() === label)!;
    const press = async (key: string) => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await fixture.whenStable();
    };
    const chevron = async (label: string) => {
      row(label).querySelector<HTMLElement>('[aria-hidden="true"]')!.click();
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      row(label).click();
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      root,
      rows,
      labels,
      row,
      press,
      chevron,
      click,
    };
  }

  it('expands with the chevron and keeps the state in expandedKeys', async () => {
    const { host, labels, chevron, fixture } = await setup();
    expect(labels()).toEqual(['Documents', 'Music', 'Lazy', 'Locked']);
    await chevron('Documents');
    expect(labels()).toEqual(['Documents', 'CV', 'Letter', 'Music', 'Lazy', 'Locked']);
    expect(host.expanded()).toEqual({ docs: true });
    host.expanded.set({ docs: true, music: true });
    await fixture.whenStable();
    expect(labels()).toContain('Song');
    expect(host.events).toEqual(['expand:Documents']);
  });

  it('emits nodeExpand for a lazy node without children', async () => {
    const { host, chevron } = await setup();
    await chevron('Lazy');
    expect(host.events).toEqual(['expand:Lazy']);
  });

  it('follows the tree keyboard pattern', async () => {
    const { row, press } = await setup();
    row('Documents').focus();
    await press('ArrowRight');
    expect(row('Documents').getAttribute('aria-expanded')).toBe('true');
    await press('ArrowRight');
    expect(document.activeElement).toBe(row('CV'));
    await press('ArrowDown');
    expect(document.activeElement).toBe(row('Letter'));
    await press('ArrowLeft');
    expect(document.activeElement).toBe(row('Documents'));
    await press('ArrowLeft');
    expect(row('Documents').getAttribute('aria-expanded')).toBe('false');
    await press('End');
    expect(document.activeElement).toBe(row('Locked'));
  });

  it('keeps one row in the tab order and moves it with the focus', async () => {
    const { row, rows, press, chevron } = await setup();
    const tabbable = () => rows().filter((r) => r.tabIndex === 0);
    expect(tabbable()).toEqual([row('Documents')]);
    row('Documents').focus();
    await press('ArrowDown');
    expect(tabbable()).toEqual([row('Music')]);
    await chevron('Lazy');
    expect(tabbable()).toEqual([row('Lazy')]);
    expect(document.activeElement).toBe(row('Lazy'));
  });

  it('checks descendants and shows the partial state of the parent', async () => {
    const { host, row, click, chevron } = await setup('checkbox');
    await chevron('Documents');
    await click('Documents');
    expect(row('CV').getAttribute('aria-checked')).toBe('true');
    expect(row('Letter').getAttribute('aria-checked')).toBe('true');
    await click('CV');
    expect(row('Documents').getAttribute('aria-checked')).toBe('mixed');
    expect((host.selection() as FxTreeNode[]).map((n) => n.key)).toEqual(['letter']);
  });

  it('selects in single mode and ignores nodes with selectable: false', async () => {
    const { host, row, click } = await setup('single');
    await click('Music');
    expect((host.selection() as FxTreeNode).key).toBe('music');
    expect(row('Music').getAttribute('aria-selected')).toBe('true');
    await click('Locked');
    expect((host.selection() as FxTreeNode).key).toBe('music');
  });

  it('filters, and a collapse made during the filter is not persisted', async () => {
    const { fixture, host, root, labels, chevron } = await setup();
    host.expanded.set({ docs: false });
    const input = root.querySelector('input')!;
    input.value = 'cv';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    // the explicit `false` from before the filter must not hide the match
    expect(labels()).toEqual(['Documents', 'CV']);
    await chevron('Documents');
    expect(labels()).toEqual(['Documents']);
    expect(host.expanded()).toEqual({ docs: false });
    input.value = '';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(labels()).toEqual(['Documents', 'Music', 'Lazy', 'Locked']);
  });
});
