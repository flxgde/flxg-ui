import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTreeNode } from '@flxg/ui';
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
      ],
    },
  ];
  readonly selection = signal<FxTreeNode | null | undefined>(null);
  readonly events: string[] = [];
}

describe('FxOrganizationChart', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = () => el.textContent ?? '';
    const toggles = () => Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
    return { fixture, el, text, toggles };
  }

  it('renders open by default except nodes with expanded: false', () => {
    const { text } = setup();
    expect(text()).toContain('[Dev]');
    expect(text()).toContain('[CFO]');
    expect(text()).not.toContain('[Acc]');
  });

  it('collapse hides the children and emits, the button expands again', () => {
    const { fixture, text, toggles } = setup();
    toggles()[0].click(); // CEO
    fixture.detectChanges();
    expect(text()).not.toContain('[CTO]');
    expect(fixture.componentInstance.events).toEqual(['collapse:CEO']);
    toggles()[0].click();
    fixture.detectChanges();
    expect(text()).toContain('[CTO]');
    toggles()[2].click(); // CFO
    fixture.detectChanges();
    expect(text()).toContain('[Acc]');
  });

  it('selection is two-way: click selects, click again clears, Enter selects', () => {
    const { fixture, el } = setup();
    const items = () => Array.from(el.querySelectorAll<HTMLElement>('[role="treeitem"]'));
    el.querySelectorAll<HTMLElement>('[data-card]')[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selection()?.key).toBe('cto');
    expect(items()[1].getAttribute('aria-selected')).toBe('true');
    el.querySelectorAll<HTMLElement>('[data-card]')[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selection()).toBeNull();
    items()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selection()?.key).toBe('dev');
  });
});
