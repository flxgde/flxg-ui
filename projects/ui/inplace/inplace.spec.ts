import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FX_INPLACE } from './inplace.module';

@Component({
  imports: [FX_INPLACE],
  template: `
    <fx-inplace [(active)]="active" [closable]="closable()" [disabled]="disabled()">
      <ng-template fxInplaceDisplay>Show</ng-template>
      <ng-template fxInplaceContent><input id="field" /></ng-template>
    </fx-inplace>
  `,
})
class Host {
  readonly active = signal(false);
  readonly closable = signal(true);
  readonly disabled = signal(false);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const display = () => el.querySelector<HTMLButtonElement>('button');
  const field = () => el.querySelector<HTMLInputElement>('#field');
  return { fixture, display, field };
}

describe('FxInplace', () => {
  it('activates by click, moves focus into the content and returns it on close and Escape', async () => {
    const { fixture, display, field } = await setup();
    document.body.append(fixture.nativeElement);
    expect(field()).toBeNull();

    display()!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(true);
    expect(document.activeElement).toBe(field());

    fixture.nativeElement.querySelector('button[aria-label]').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(false);
    expect(document.activeElement).toBe(display());

    display()!.click();
    await fixture.whenStable();
    field()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(false);
    expect(document.activeElement).toBe(display());
    fixture.nativeElement.remove();
  });

  it('Escape does nothing without closable, and disabled blocks activation', async () => {
    const { fixture, display, field } = await setup();
    fixture.componentInstance.closable.set(false);
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(display()!.disabled).toBe(true);
    display()!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(false);

    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    display()!.click();
    await fixture.whenStable();
    field()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(true);
  });
});
