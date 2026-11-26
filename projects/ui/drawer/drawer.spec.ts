import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxDrawer } from './drawer';

@Component({
  imports: [FxDrawer],
  template: `
    <fx-drawer [(visible)]="open" header="Filters" [dismissible]="dismissible()">
      <p>Drawer body</p>
    </fx-drawer>
  `,
})
class Host {
  readonly open = signal(false);
  readonly dismissible = signal(true);
}

describe('FxDrawer', () => {
  async function openDrawer(dismissible: boolean) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.dismissible.set(dismissible);
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    return fixture;
  }
  const backdrop = () => document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!;

  it('opens with its content, named by the header, and closes on backdrop click when dismissible', async () => {
    const fixture = await openDrawer(true);
    const el = document.querySelector<HTMLElement>('[role=dialog]')!;
    expect(el.textContent).toContain('Drawer body');
    expect(document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent).toContain(
      'Filters',
    );

    backdrop().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(document.querySelector('[role=dialog]')).toBeNull();
  });

  it('stays open on backdrop click when not dismissible', async () => {
    const fixture = await openDrawer(false);
    backdrop().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(true);
    expect(document.querySelector('[role=dialog]')).not.toBeNull();
  });
});
