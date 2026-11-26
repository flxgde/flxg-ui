import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxDialogFooter } from './dialog-footer';
import { FxInlineDialog } from './inline-dialog';

@Component({
  imports: [FxInlineDialog, FxDialogFooter],
  template: `
    <fx-inline-dialog [(visible)]="open" header="Edit user">
      <p>Projected body</p>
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

  it('opens with header and projected content when visible is set, closes when it is cleared', async () => {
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
    dialog()!.querySelector<HTMLButtonElement>('button[aria-label]')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('does not close on backdrop click unless dismissableMask is set', async () => {
    const fixture = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(true);
  });
});
