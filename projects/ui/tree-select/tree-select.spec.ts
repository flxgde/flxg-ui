import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FxTreeNode } from '@flxg/ui';
import { FxTreeSelection } from '@flxg/ui/tree';
import { FxTreeSelect } from './tree-select';

const NODES: FxTreeNode[] = [
  {
    key: 'eu',
    label: 'Europe',
    expanded: true,
    children: [
      { key: 'de', label: 'Germany' },
      { key: 'fr', label: 'France' },
    ],
  },
  { key: 'as', label: 'Asia', children: [{ key: 'jp', label: 'Japan' }] },
];

function mount<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  const root: HTMLElement = fixture.nativeElement;
  return {
    host: fixture.componentInstance,
    root,
    trigger: () => root.querySelector<HTMLElement>('[role=combobox]')!,
    items: () =>
      Array.from(document.querySelectorAll<HTMLElement>('.cdk-overlay-container [role=treeitem]')),
    item: (label: string) =>
      Array.from(
        document.querySelectorAll<HTMLElement>('.cdk-overlay-container [role=treeitem]'),
      ).find((i) => i.textContent!.trim() === label)!,
    stable: async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    },
  };
}

describe('FxTreeSelect', () => {
  it('opens into the tree, selects in single mode, closes and shows the label', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `<fx-tree-select aria-label="Region" [options]="nodes" [(value)]="picked" />`,
    })
    class Host {
      nodes = NODES;
      readonly picked = signal<FxTreeSelection>(null);
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    expect(t.trigger().getAttribute('aria-expanded')).toBe('true');
    expect(t.trigger().getAttribute('aria-controls')).toBe(
      document.querySelector('.cdk-overlay-container [role=tree]')!.id,
    );
    expect(t.items().length).toBe(4);
    expect(t.items().some((i) => i === document.activeElement)).toBe(true);
    t.item('France').click();
    await t.stable();
    expect(t.host.picked()).toBe(NODES[0].children![1]);
    expect(t.items().length).toBe(0);
    expect(t.trigger().textContent).toContain('France');
    expect(document.activeElement).toBe(t.trigger());
  });

  it('keeps the popup open in checkbox mode', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `<fx-tree-select
        aria-label="Region"
        selectionMode="checkbox"
        [options]="nodes"
        [(value)]="picked"
      />`,
    })
    class Host {
      nodes = NODES;
      readonly picked = signal<FxTreeSelection>(null);
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    t.item('Germany').click();
    await t.stable();
    t.item('France').click();
    await t.stable();
    expect(t.items().length).toBe(4);
    expect(t.trigger().getAttribute('aria-expanded')).toBe('true');
    expect(t.trigger().textContent).toContain('Europe');
  });

  it('shows only the top-most checked node in checkbox mode, the value holds all checked nodes', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `<fx-tree-select
        aria-label="Region"
        selectionMode="checkbox"
        [options]="nodes"
        [(value)]="picked"
      />`,
    })
    class Host {
      nodes = NODES;
      readonly picked = signal<FxTreeSelection>(null);
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    t.item('Europe').click();
    await t.stable();
    const text = t.trigger().textContent!;
    expect(text).toContain('Europe');
    expect(text).not.toContain('Germany');
    expect(text).not.toContain('France');
    expect(t.host.picked()).toEqual(expect.arrayContaining([...[NODES[0], ...NODES[0].children!]]));
    expect((t.host.picked() as FxTreeNode[]).length).toBe(3);
  });

  it('works with ngModel and reactive forms (write, change, clear)', async () => {
    @Component({
      imports: [FxTreeSelect, FormsModule, ReactiveFormsModule],
      template: `
        <fx-tree-select aria-label="A" showClear [options]="nodes" [(ngModel)]="model" />
        <fx-tree-select aria-label="B" [options]="nodes" [formControl]="ctrl" />
      `,
    })
    class Host {
      nodes = NODES;
      model: unknown = NODES[0];
      ctrl = new FormControl<unknown>(null);
    }
    const t = mount(Host);
    await t.stable();
    const triggers = Array.from(t.root.querySelectorAll('[role=combobox]'));
    expect(triggers[0].textContent).toContain('Europe');
    t.host.ctrl.setValue(NODES[1]);
    await t.stable();
    expect(triggers[1].textContent).toContain('Asia');
    t.root.querySelector<HTMLElement>('button[aria-label=Clear]')!.click();
    await t.stable();
    expect(t.host.model).toBeNull();
    (triggers[1] as HTMLElement).click();
    await t.stable();
    t.item('Asia').click();
    await t.stable();
    expect(t.host.ctrl.value).toBeNull();
    expect(t.host.ctrl.touched).toBe(true);
  });

  it('closes on Escape and returns focus; passes lazy expand events through', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `<fx-tree-select
        aria-label="Region"
        [options]="lazy"
        (nodeExpand)="expanded.push($event.node.label ?? '')"
      />`,
    })
    class Host {
      lazy: FxTreeNode[] = [{ key: 'l', label: 'Lazy', leaf: false }];
      expanded: string[] = [];
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    const row = t.item('Lazy');
    row.focus();
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await t.stable();
    expect(t.host.expanded).toEqual(['Lazy']);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await t.stable();
    expect(t.items().length).toBe(0);
    expect(document.activeElement).toBe(t.trigger());
  });

  it('focuses the filter on open, ArrowDown moves into the tree', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `<fx-tree-select aria-label="Region" filter [options]="nodes" />`,
    })
    class Host {
      nodes = NODES;
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    const input = document.querySelector<HTMLInputElement>('.cdk-overlay-container input')!;
    expect(document.activeElement).toBe(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await t.stable();
    expect(t.items().some((i) => i === document.activeElement)).toBe(true);
  });

  it('removes a chip and emits nodeUnselect, but not when disabled', async () => {
    @Component({
      imports: [FxTreeSelect],
      template: `
        <fx-tree-select
          aria-label="A"
          selectionMode="multiple"
          display="chip"
          [options]="nodes"
          [(value)]="picked"
          (nodeUnselect)="unselected.push($event.node.label ?? '')"
        />
        <fx-tree-select
          aria-label="B"
          disabled
          selectionMode="multiple"
          display="chip"
          [options]="nodes"
          [(value)]="locked"
        />
      `,
    })
    class Host {
      nodes = NODES;
      readonly picked = signal<FxTreeSelection>([NODES[0], NODES[1]]);
      readonly locked = signal<FxTreeSelection>([NODES[0]]);
      unselected: string[] = [];
    }
    const t = mount(Host);
    await t.stable();
    const triggers = Array.from(t.root.querySelectorAll<HTMLElement>('[role=combobox]'));
    expect(triggers[1].querySelector('button')).toBeNull();
    triggers[1].click();
    await t.stable();
    expect(t.items().length).toBe(0);
    triggers[0].querySelector<HTMLElement>('button')!.click();
    await t.stable();
    expect(t.host.unselected).toEqual(['Europe']);
    expect(t.host.picked()).toEqual([NODES[1]]);
  });
});
