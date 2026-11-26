import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxStep } from './step';
import { FxStepContent } from './step-content';
import { FxStepList } from './step-list';
import { FxStepPanel } from './step-panel';
import { FxStepPanels } from './step-panels';
import { FxStepper } from './stepper';

const IMPORTS = [FxStepper, FxStepList, FxStep, FxStepPanels, FxStepPanel, FxStepContent];

@Component({
  imports: IMPORTS,
  template: `
    <fx-stepper [(value)]="value" [linear]="linear()">
      <fx-step-list>
        <fx-step [value]="1">One</fx-step>
        <fx-step [value]="2" [disabled]="skipTwo()">Two</fx-step>
        <fx-step [value]="3">Three</fx-step>
      </fx-step-list>
      <fx-step-panels>
        <fx-step-panel [value]="1">
          <ng-template fxStepContent let-go="activateCallback">
            Panel one <button (click)="go(2)">Next</button> <button (click)="go(3)">Jump</button>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="2">
          <ng-template fxStepContent let-go="activateCallback" let-active="active">
            Panel two {{ active }} <button (click)="go(1)">Back</button>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="3">Panel three</fx-step-panel>
      </fx-step-panels>
    </fx-stepper>
  `,
})
class Host {
  readonly value = signal<number | undefined>(1);
  readonly linear = signal(false);
  readonly skipTwo = signal(false);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const step = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]')).find((t) =>
      t.textContent?.includes(name),
    )!;
  const panel = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]')).find(
      (p) => p.getAttribute('aria-labelledby') === step(name).id,
    )!;
  const button = (name: string) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === name,
    )!;
  const press = async (el: Element, key: string) => {
    const keyCode = { Enter: 13, End: 35, Home: 36, ArrowLeft: 37, ArrowRight: 39 }[key];
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
  };
  return { fixture, root, step, panel, button, press, host: fixture.componentInstance };
}

describe('FxStepper', () => {
  it('switches steps with activateCallback from the content template and updates [(value)]', async () => {
    const { fixture, step, panel, button, host } = await setup();
    expect(step('One').getAttribute('aria-current')).toBe('step');
    expect(panel('One').hidden).toBe(false);
    expect(panel('Two').hidden).toBe(true);

    // Focus follows: the Next button is hidden with its panel, so the new step header gets the focus.
    button('Next').focus();
    button('Next').click();
    await fixture.whenStable();
    expect(host.value()).toBe(2);
    expect(document.activeElement).toBe(step('Two'));
    expect(step('Two').getAttribute('aria-current')).toBe('step');
    expect(step('One').getAttribute('aria-current')).toBeNull();
    expect(panel('Two').hidden).toBe(false);
    expect(panel('One').hidden).toBe(true);
    expect(panel('Two').textContent).toContain('Panel two true');

    button('Back').focus();
    button('Back').click();
    await fixture.whenStable();
    expect(host.value()).toBe(1);
    expect(panel('Two').textContent).toContain('Panel two false');
    expect(document.activeElement).toBe(step('One'));

    // A value change from outside, with the focus elsewhere, must not steal the focus.
    step('Three').focus();
    host.value.set(2);
    await fixture.whenStable();
    expect(document.activeElement).toBe(step('Three'));
  });

  it('ignores activateCallback for a disabled step and warns', async () => {
    const { fixture, button, host } = await setup();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.skipTwo.set(true);
    await fixture.whenStable();
    button('Next').focus();
    button('Next').click();
    await fixture.whenStable();
    expect(host.value()).toBe(1);
    expect(document.activeElement).toBe(button('Next'));
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('linear: later steps are blocked for click and keyboard, earlier ones are allowed, activateCallback still jumps', async () => {
    const { fixture, step, press, button, host } = await setup();
    host.linear.set(true);
    await fixture.whenStable();
    expect(step('Two').getAttribute('aria-disabled')).toBe('true');
    expect(step('One').getAttribute('aria-disabled')).toBeNull();

    step('Three').click();
    await fixture.whenStable();
    expect(host.value()).toBe(1);

    step('One').focus();
    await press(step('One'), 'ArrowRight'); // blocked steps are skipped, only step one is left
    expect(document.activeElement).toBe(step('One'));
    await press(step('One'), 'Enter');
    expect(host.value()).toBe(1);

    button('Jump').click();
    await fixture.whenStable();
    expect(host.value()).toBe(3);
    expect(step('Two').getAttribute('aria-disabled')).toBeNull();

    step('One').click();
    await fixture.whenStable();
    expect(host.value()).toBe(1);
  });

  // Beyond the plan: guards the keyboard handling (disabled steps skipped, no activation on focus).
  it('moves the focus with arrow keys, Home and End without activating, skipping disabled steps', async () => {
    const { fixture, step, press, host } = await setup();
    host.skipTwo.set(true);
    await fixture.whenStable();
    step('One').focus();
    await press(step('One'), 'ArrowRight');
    expect(document.activeElement).toBe(step('Three'));
    expect(host.value()).toBe(1);
    await press(step('Three'), 'Home');
    expect(document.activeElement).toBe(step('One'));
    await press(step('One'), 'End');
    expect(document.activeElement).toBe(step('Three'));
    await press(step('Three'), 'Enter');
    expect(host.value()).toBe(3);
  });

  // Beyond the plan: without a fallback the whole step list would be unreachable with Tab.
  it('keeps a roving tab stop when no value matches or the active step is disabled', async () => {
    const { fixture, step, host } = await setup();
    host.value.set(undefined);
    await fixture.whenStable();
    expect(step('One').tabIndex).toBe(0);
    expect(step('Two').tabIndex).toBe(-1);

    host.skipTwo.set(true);
    host.value.set(2);
    await fixture.whenStable();
    expect(step('One').tabIndex).toBe(0);
    expect(step('Two').tabIndex).toBe(-1);
  });

  it('keeps nested steppers apart: the inner lazy content appears once, in its own panel only', async () => {
    @Component({
      imports: IMPORTS,
      template: `
        <fx-stepper [value]="1">
          <fx-step-list><fx-step [value]="1">Outer</fx-step></fx-step-list>
          <fx-step-panels>
            <fx-step-panel [value]="1">
              <fx-stepper [value]="'a'">
                <fx-step-list>
                  <fx-step value="a">A</fx-step>
                  <fx-step value="b">B</fx-step>
                </fx-step-list>
                <fx-step-panels>
                  <fx-step-panel value="a">Inner a</fx-step-panel>
                  <fx-step-panel value="b">
                    <ng-template fxStepContent>Inner lazy</ng-template>
                  </fx-step-panel>
                </fx-step-panels>
              </fx-stepper>
            </fx-step-panel>
          </fx-step-panels>
        </fx-stepper>
      `,
    })
    class Nested {}
    const fixture = TestBed.createComponent(Nested);
    const el: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    // The inner template is not activated yet, and the outer panel must not render it either.
    expect(fixture.nativeElement.textContent).not.toContain('Inner lazy');
    expect(fixture.nativeElement.textContent).toContain('Inner a');

    const inner = Array.from(el.querySelectorAll<HTMLElement>('[role="tab"]')).find((t) =>
      t.textContent?.includes('B'),
    )!;
    inner.click();
    await fixture.whenStable();
    expect(el.textContent!.split('Inner lazy').length - 1).toBe(1);
  });
});
