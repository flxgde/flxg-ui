import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FX_CONFIG } from '@flxgde/ui';
import { FxSelect } from '@flxgde/ui/select';
import { FxDrawer } from './drawer';

@Component({
  imports: [FxDrawer, FxSelect],
  template: `
    <fx-drawer [(visible)]="open" [header]="header()" [modal]="modal()" aria-label="Unnamed">
      <p>Drawer body</p>
      <fx-select [options]="['Berlin', 'Vienna']" />
    </fx-drawer>
  `,
})
class Host {
  readonly open = signal(true);
  readonly modal = signal(true);
  readonly header = signal<string | undefined>('Filters');
}

// The backdrop is a plain div without role or name, so it can only be found by its CDK class.
const backdrop = () => document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!;
const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');

async function mount(configure: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  configure(fixture.componentInstance);
  await fixture.whenStable();
  return fixture;
}

describe('FxDrawer', () => {
  it('opens named by its header, closes on backdrop click and writes visible back', async () => {
    const fixture = await mount();
    const el = dialog()!;
    expect(el.textContent).toContain('Drawer body');
    expect(document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent).toContain(
      'Filters',
    );
    expect(el.getAttribute('aria-modal')).toBe('true');

    backdrop().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(dialog()).toBeNull();
  });

  it('uses aria-label without a header and is not aria-modal without a backdrop', async () => {
    await mount((host) => {
      host.header.set(undefined);
      host.modal.set(false);
    });
    const el = dialog()!;
    expect(el.getAttribute('aria-label')).toBe('Unnamed');
    expect(el.hasAttribute('aria-labelledby')).toBe(false);
    expect(el.getAttribute('aria-modal')).toBe('false');
    expect(document.querySelector('.cdk-overlay-backdrop')).toBeNull();
  });

  it('closes the select popup first on backdrop click and keeps the drawer open', async () => {
    const fixture = await mount();
    const trigger = dialog()!.querySelector<HTMLElement>('[role=combobox]')!;
    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    backdrop().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    backdrop().click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.componentInstance.open()).toBe(true);

    backdrop().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('closes with the close button', async () => {
    const fixture = await mount();
    dialog()!
      .querySelector<HTMLButtonElement>(
        `button[aria-label="${TestBed.inject(FX_CONFIG).labels.close}"]`,
      )!
      .click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
