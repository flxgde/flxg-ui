import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FxSlider } from '@flxgde/ui/slider';

@Component({
  imports: [FxSlider, ReactiveFormsModule],
  template: `
    <fx-slider id="single" [(value)]="single" [step]="0.1" [max]="1" aria-label="Volume" />
    <fx-slider id="range" range [formControl]="ctrl" />
  `,
})
class Host {
  readonly single = signal<number | [number, number]>(0.2);
  ctrl = new FormControl<number | [number, number]>([20, 60]);
}

function press(el: Element, key: string): void {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('FxSlider', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const thumbs = (id: string): HTMLElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll(`#${id} [role="slider"]`));
    return { fixture, thumbs };
  }

  it('changes the value with the keyboard and keeps aria-valuenow in sync', async () => {
    const { fixture, thumbs } = await setup();
    const [thumb] = thumbs('single');
    expect(thumb.getAttribute('aria-valuenow')).toBe('0.2');
    expect(thumb.getAttribute('aria-label')).toBe('Volume');

    press(thumb, 'ArrowRight');
    press(thumb, 'ArrowRight');
    await fixture.whenStable();
    // float noise is removed: 0.2 + 2 * 0.1 is exactly 0.4
    expect(fixture.componentInstance.single()).toBe(0.4);
    expect(thumb.getAttribute('aria-valuenow')).toBe('0.4');

    press(thumb, 'End');
    await fixture.whenStable();
    expect(fixture.componentInstance.single()).toBe(1);
    press(thumb, 'Home');
    await fixture.whenStable();
    expect(thumb.getAttribute('aria-valuenow')).toBe('0');
  });

  it('range thumbs cannot cross and expose each other as their limits', async () => {
    const { fixture, thumbs } = await setup();
    const [lower, upper] = thumbs('range');
    expect(lower.getAttribute('aria-label')).toBe('Minimum');
    expect(upper.getAttribute('aria-label')).toBe('Maximum');
    expect(lower.getAttribute('aria-valuemax')).toBe('60');
    expect(upper.getAttribute('aria-valuemin')).toBe('20');

    press(lower, 'End');
    await fixture.whenStable();
    expect(fixture.componentInstance.ctrl.value).toEqual([60, 60]);

    press(upper, 'Home');
    await fixture.whenStable();
    expect(fixture.componentInstance.ctrl.value).toEqual([60, 60]);
    press(upper, 'PageUp');
    await fixture.whenStable();
    expect(fixture.componentInstance.ctrl.value).toEqual([60, 70]);
  });

  it('writes and reads through the value accessor', async () => {
    const { fixture, thumbs } = await setup();
    const { ctrl } = fixture.componentInstance;
    const [lower, upper] = thumbs('range');

    ctrl.setValue([10, 90]);
    await fixture.whenStable();
    expect(lower.getAttribute('aria-valuenow')).toBe('10');
    expect(upper.getAttribute('aria-valuenow')).toBe('90');

    press(upper, 'ArrowLeft');
    await fixture.whenStable();
    expect(ctrl.value).toEqual([10, 89]);

    ctrl.disable();
    await fixture.whenStable();
    expect(lower.getAttribute('aria-disabled')).toBe('true');
    press(lower, 'ArrowRight');
    expect(ctrl.value).toEqual([10, 89]);
  });

  it('range thumbs on the same value move in the direction of the drag', async () => {
    const { fixture, thumbs } = await setup();
    const { ctrl } = fixture.componentInstance;
    const slider: HTMLElement = fixture.nativeElement.querySelector('#range');
    // jsdom has no layout: a 100px track from x=0 maps clientX to the value 0..100
    slider.querySelector('div')!.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 8 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    const pointer = (type: string, clientX: number) =>
      new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 });
    // the first move stays within one step of the shared value: the drag is decided only once the value changes
    const drag = async (wobble: number, to: number) => {
      ctrl.setValue([50, 50]);
      await fixture.whenStable();
      thumbs('range')[1].dispatchEvent(pointer('pointerdown', 50));
      slider.dispatchEvent(pointer('pointermove', wobble));
      slider.dispatchEvent(pointer('pointermove', to));
      slider.dispatchEvent(pointer('pointerup', to));
      await fixture.whenStable();
    };

    await drag(50.4, 40);
    expect(ctrl.value).toEqual([40, 50]);
    expect(document.activeElement).toBe(thumbs('range')[0]);
    await drag(49.6, 60);
    expect(ctrl.value).toEqual([50, 60]);
  });
});
