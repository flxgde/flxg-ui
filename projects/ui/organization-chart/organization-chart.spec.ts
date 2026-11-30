import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTreeNode } from '@flxgde/ui';
import { FX_ORGANIZATION_CHART } from './organization-chart.module';

@Component({
  imports: [FX_ORGANIZATION_CHART],
  template: `
    <fx-organization-chart
      aria-label="Team"
      collapsible
      selectionMode="single"
      [value]="team"
      [(selection)]="selection"
      [(expandedKeys)]="expanded"
      (nodeExpand)="events.push('expand:' + $event.node.label)"
      (nodeCollapse)="events.push('collapse:' + $event.node.label)"
    >
      <ng-template fxTreeNode let-node>[{{ node.label }}]</ng-template>
    </fx-organization-chart>
  `,
})
class Host {
  readonly team: FxTreeNode[] = [
    {
      key: 'ceo',
      label: 'CEO',
      children: [
        { key: 'cto', label: 'CTO', children: [{ key: 'dev', label: 'Dev' }] },
        { key: 'cfo', label: 'CFO', expanded: false, children: [{ key: 'acc', label: 'Acc' }] },
        { key: 'lazy', label: 'Lazy', leaf: false },
      ],
    },
  ];
  readonly selection = signal<FxTreeNode | null | undefined>(null);
  readonly expanded = signal<Record<string, boolean>>({});
  readonly events: string[] = [];
}

/** Accessible name: `aria-labelledby` (a self reference counts as its `aria-label`), else the text. */
function nameOf(el: HTMLElement): string {
  const ids = el.getAttribute('aria-labelledby')?.split(' ');
  if (!ids) return el.getAttribute('aria-label') ?? (el.textContent ?? '').trim();
  const root = el.ownerDocument;
  return ids
    .map((id) => {
      const ref = root.getElementById(id)!;
      return ref === el ? ref.getAttribute('aria-label') : (ref.textContent ?? '').trim();
    })
    .join(' ');
}

describe('FxOrganizationChart', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => nameOf(b) === name);
    const click = (name: string) => {
      button(name)!.click();
      fixture.detectChanges();
    };
    return { fixture, el, button, click, host: fixture.componentInstance };
  }

  it('renders open by default except nodes with expanded: false or without children', () => {
    const { button, el } = setup();
    expect(button('[Dev]')).toBeTruthy();
    expect(button('[Acc]')).toBeUndefined();
    expect(button('Toggle [CFO]')!.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('[role="tree"]')).toBeNull();
  });

  it('the name lands on the list, not on the host', () => {
    const { el } = setup();
    expect(el.querySelector('fx-organization-chart')?.getAttribute('aria-label')).toBeNull();
    expect(el.querySelector('ul')?.getAttribute('aria-label')).toBe('Team');
  });

  it('collapse hides the children, writes expandedKeys and emits; expanding reverses it', () => {
    const { click, button, host } = setup();
    click('Toggle [CEO]');
    expect(button('[CTO]')).toBeUndefined();
    expect(host.expanded()['ceo']).toBe(false);
    click('Toggle [CEO]');
    expect(button('[CTO]')).toBeTruthy();
    click('Toggle [CFO]');
    expect(button('[Acc]')).toBeTruthy();
    expect(host.events).toEqual(['collapse:CEO', 'expand:CEO', 'expand:CFO']);
  });

  it('a lazy node (leaf: false) starts collapsed and first emits expand', () => {
    const { click, button, host } = setup();
    expect(button('Toggle [Lazy]')!.getAttribute('aria-expanded')).toBe('false');
    click('Toggle [Lazy]');
    expect(host.events).toEqual(['expand:Lazy']);
  });

  it('selection is two-way through the card buttons (aria-pressed)', () => {
    const { click, button, host } = setup();
    click('[CTO]');
    expect(host.selection()?.key).toBe('cto');
    expect(button('[CTO]')!.getAttribute('aria-pressed')).toBe('true');
    click('[CTO]');
    expect(host.selection()).toBeNull();
    expect(button('[CTO]')!.getAttribute('aria-pressed')).toBe('false');
  });

  it('collapsing while the focus is inside the subtree moves it to the toggle button', () => {
    const { click, button } = setup();
    button('[Dev]')!.focus();
    click('Toggle [CEO]');
    expect(document.activeElement).toBe(button('Toggle [CEO]'));
  });
});
