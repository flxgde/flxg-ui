import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FX_DEFAULT_CONFIG } from '../src/lib/config';
import { FxDialogContent } from './dialog-content';
import { FxDialogFooter } from './dialog-footer';
import { FxInlineDialog } from './inline-dialog';

let lazyCreated = 0;

@Component({ selector: 'fx-probe', template: 'Lazy body' })
class Probe {
  constructor() {
    lazyCreated++;
  }
}

@Component({
  imports: [FxInlineDialog, FxDialogFooter, FxDialogContent, Probe],
  template: `
    <fx-inline-dialog [(visible)]="open" header="Edit user">
      <p>Projected body</p>
      <ng-template fxDialogContent><fx-probe /></ng-template>
      <div fxDialogFooter><button>Done</button></div>
    </fx-inline-dialog>
  `,
})
class Host {
  readonly open = signal(false);
}

describe('FxInlineDialog', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture;
  }
  const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
  const closeButton = () =>
    dialog()!.querySelector<HTMLButtonElement>(
      `button[aria-label="${FX_DEFAULT_CONFIG.labels.close}"]`,
    )!;

  it('opens with header and projected content, closes when visible is cleared and shows it again on reopen', async () => {
    const fixture = await setup();
    expect(dialog()).toBeNull();

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    const el = dialog()!;
    expect(el.textContent).toContain('Projected body');
    expect(el.textContent).toContain('Done');
    expect(document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent).toContain(
      'Edit user',
    );

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    expect(dialog()).toBeNull();

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(dialog()!.textContent).toContain('Projected body');
    expect(dialog()!.textContent).toContain('Done');
  });

  it('creates fxDialogContent only while open', async () => {
    lazyCreated = 0;
    const fixture = await setup();
    expect(lazyCreated).toBe(0);

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(lazyCreated).toBe(1);
    expect(dialog()!.textContent).toContain('Lazy body');

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(lazyCreated).toBe(2);
  });

  it('writes visible back to false on Escape and on the close button', async () => {
    const fixture = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    dialog()!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(dialog()).toBeNull();

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    closeButton().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('does not close on backdrop click unless dismissableMask is set', async () => {
    const fixture = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    // The backdrop is a plain div without role or name, so it can only be found by its CDK class.
    document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(true);
  });
  it('stays open when visible is set back to true while the leave animation runs', async () => {
    const fixture = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    document.querySelector<HTMLElement>('.cdk-overlay-pane')!.style.transitionDuration = '40ms';

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 120));
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(true);
    expect(document.querySelectorAll('[role=dialog]')).toHaveLength(1);
  });

  it('passes the next Escape to the dialog below while the top one leaves', async () => {
    @Component({
      imports: [FxInlineDialog],
      template: `
        <fx-inline-dialog [(visible)]="outer" header="Outer"><p>Outer body</p></fx-inline-dialog>
        <fx-inline-dialog [(visible)]="inner" header="Inner"><p>Inner body</p></fx-inline-dialog>
      `,
    })
    class Stacked {
      readonly outer = signal(true);
      readonly inner = signal(false);
    }
    // jsdom has no stylesheet: give the panes a transition so that the top dialog stays attached while it leaves.
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = '.cdk-overlay-pane { transition-duration: 1s; }';
    const fixture = TestBed.createComponent(Stacked);
    await fixture.whenStable();
    fixture.componentInstance.inner.set(true);
    await fixture.whenStable();
    const escape = () =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
      );

    escape();
    await fixture.whenStable();
    expect(fixture.componentInstance.inner()).toBe(false);
    escape(); // right away: the inner dialog is still attached while it leaves
    await fixture.whenStable();
    expect(fixture.componentInstance.outer()).toBe(false);
    style.remove();
  });
});
