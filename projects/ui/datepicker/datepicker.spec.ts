import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideFxUi } from '@flxg/ui';
import { FxFloatLabel } from '@flxg/ui/field';
import { FxDateRange } from './date-range';
import { FxDatePicker } from './datepicker';

const LABEL = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });

@Component({
  imports: [FxDatePicker, FxFloatLabel],
  template: `<fx-float-label>
    <fx-datepicker inputId="d" [selectionMode]="mode()" [minDate]="min()" [(value)]="value" />
    <label for="d">Date</label>
  </fx-float-label>`,
})
class Host {
  readonly value = signal<Date | FxDateRange | null>(null);
  readonly mode = signal<'single' | 'range'>('single');
  readonly min = signal<Date | null>(null);
}

function press(element: Element, key: string, init: KeyboardEventInit = {}): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
  );
}

async function mount(setup: (host: Host) => void = () => {}) {
  const fixture = TestBed.createComponent(Host);
  setup(fixture.componentInstance);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const input = () => root.querySelector<HTMLInputElement>('input')!;
  return {
    host: fixture.componentInstance,
    root,
    stable,
    input,
    button: () => root.querySelector<HTMLButtonElement>('button[aria-haspopup=dialog]')!,
    dialog: () => document.querySelector<HTMLElement>('.cdk-overlay-container [role=dialog]'),
    day: (y: number, m: number, d: number) =>
      Array.from(
        document.querySelectorAll<HTMLButtonElement>(
          '.cdk-overlay-container [role=gridcell] button',
        ),
      ).find((b) => b.getAttribute('aria-label') === LABEL.format(new Date(y, m, d)))!,
    type: async (text: string) => {
      input().value = text;
      input().dispatchEvent(new Event('input'));
      input().dispatchEvent(new Event('blur'));
      await stable();
    },
  };
}

describe('FxDatePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 0, 10, 9, 30));
    TestBed.configureTestingModule({
      providers: [provideFxUi({ locale: 'en-US', firstDayOfWeek: 0 })],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('takes typed dates over and flags text that is not a valid date', async () => {
    const t = await mount();
    await t.type('01/15/2026');
    expect(t.host.value()).toEqual(new Date(2026, 0, 15));
    expect(t.input().getAttribute('aria-invalid')).toBeNull();

    await t.type('02/31/2026');
    expect(t.host.value()).toBeNull();
    expect(t.input().value).toBe('02/31/2026'); // the text stays to be corrected
    expect(t.input().getAttribute('aria-invalid')).toBe('true');

    await t.type('02/28/2026');
    expect(t.host.value()).toEqual(new Date(2026, 1, 28));
    expect(t.input().getAttribute('aria-invalid')).toBeNull();

    await t.type('');
    expect(t.host.value()).toBeNull();
  });

  it('rejects typed dates before minDate', async () => {
    const t = await mount((host) => host.min.set(new Date(2026, 0, 10)));
    await t.type('01/09/2026');
    expect(t.host.value()).toBeNull();
    expect(t.input().getAttribute('aria-invalid')).toBe('true');
  });

  it('opens with the button and ArrowDown, picks a day, closes and returns the focus', async () => {
    const t = await mount((host) => host.value.set(new Date(2026, 0, 15)));
    expect(t.input().value).toBe('01/15/2026');
    expect(t.button().getAttribute('aria-expanded')).toBe('false');

    t.button().click();
    await t.stable();
    expect(t.button().getAttribute('aria-expanded')).toBe('true');
    expect(t.dialog()!.getAttribute('aria-modal')).toBe('false');
    expect(document.activeElement).toBe(t.day(2026, 0, 15)); // the selected day

    press(document.activeElement!, 'Escape');
    await t.stable();
    expect(t.dialog()).toBeNull();
    expect(document.activeElement).toBe(t.input());

    press(t.input(), 'ArrowDown');
    await t.stable();
    expect(t.dialog()).not.toBeNull();
    t.day(2026, 0, 20).click();
    await t.stable();
    expect(t.host.value()).toEqual(new Date(2026, 0, 20));
    expect(t.input().value).toBe('01/20/2026');
    expect(t.dialog()).toBeNull();
    expect(document.activeElement).toBe(t.input());
  });

  it('does not open while typing and closes on an outside click without taking the focus', async () => {
    const t = await mount();
    t.input().focus();
    t.input().value = '0';
    t.input().dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.dialog()).toBeNull();

    t.button().click();
    await t.stable();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await t.stable();
    expect(t.dialog()).toBeNull();
    expect(document.activeElement).not.toBe(t.input());
  });

  it('keeps the popup open for the range start and closes after the end', async () => {
    const t = await mount((host) => host.mode.set('range'));
    t.button().click();
    await t.stable();
    t.day(2026, 0, 12).click();
    await t.stable();
    expect(t.dialog()).not.toBeNull();
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 12), end: null });
    t.day(2026, 0, 18).click();
    await t.stable();
    expect(t.dialog()).toBeNull();
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 12), end: new Date(2026, 0, 18) });
    expect(t.input().value).toBe('01/12/2026 - 01/18/2026');

    await t.type('01/20/2026 - 01/05/2026'); // swapped
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 5), end: new Date(2026, 0, 20) });
  });

  it('keeps a float label active for typed text and works with reactive forms', async () => {
    @Component({
      imports: [FxDatePicker, ReactiveFormsModule],
      template: `<fx-datepicker [formControl]="control" />`,
    })
    class FormHost {
      control = new FormControl<Date | null>(null);
    }
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const { control } = fixture.componentInstance;

    control.setValue(new Date(2026, 2, 5));
    await fixture.whenStable();
    expect(input.value).toBe('03/05/2026');
    input.value = '03/06/2026';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(control.value).toEqual(new Date(2026, 2, 6));
    expect(control.touched).toBe(true);
    control.reset();
    await fixture.whenStable();
    expect(input.value).toBe('');
    control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});
