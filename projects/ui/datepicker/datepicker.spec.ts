import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { provideFxUi } from '@flxgde/ui';
import { FxFloatLabel } from '@flxgde/ui/field';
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

    await t.type('02/31/2026');
    await t.type(''); // clearing the text clears the invalid state although the value stays null
    expect(t.input().getAttribute('aria-invalid')).toBeNull();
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

  it('picks without errors in the console (the popup closes while the calendar moves the focus)', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = await mount();
    t.button().click();
    await t.stable();
    t.day(2026, 0, 20).click();
    await t.stable();
    expect(t.dialog()).toBeNull();
    expect(t.host.value()).toEqual(new Date(2026, 0, 20));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('moves the focus to the calendar button on Tab, so the native Tab continues after the control', async () => {
    const t = await mount();
    t.button().click();
    await t.stable();
    press(document.activeElement!, 'Tab');
    await t.stable();
    expect(t.dialog()).toBeNull();
    expect(document.activeElement).toBe(t.button());
  });

  it('closes the popup when the control becomes disabled', async () => {
    @Component({
      imports: [FxDatePicker, ReactiveFormsModule],
      template: `<fx-datepicker [formControl]="control" />`,
    })
    class FormHost {
      control = new FormControl<Date | null>(null);
    }
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button[aria-haspopup=dialog]').click();
    await fixture.whenStable();
    expect(document.querySelector('[role=dialog]')).not.toBeNull();
    fixture.componentInstance.control.disable();
    await fixture.whenStable();
    expect(document.querySelector('[role=dialog]')).toBeNull();
  });

  it('keeps a float label up for typed text that is not a date and while the popup is open', async () => {
    const t = await mount();
    const label = () => t.root.querySelector('fx-float-label')!;
    expect(label().hasAttribute('data-active')).toBe(false);
    await t.type('01/');
    expect(t.host.value()).toBeNull();
    expect(label().hasAttribute('data-active')).toBe(true);
    await t.type('');
    expect(label().hasAttribute('data-active')).toBe(false);
    t.button().click();
    await t.stable();
    expect(label().hasAttribute('data-active')).toBe(true);
  });

  it('sets aria-required from Validators.required on the form control', async () => {
    @Component({
      imports: [FxDatePicker, ReactiveFormsModule],
      template: `<fx-datepicker [formControl]="control" />`,
    })
    class FormHost {
      control = new FormControl<Date | null>(null, Validators.required);
    }
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('input').getAttribute('aria-required')).toBe('true');
  });

  it('works with reactive forms', async () => {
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
    input.value = 'nope';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(control.dirty).toBe(true);
    expect(control.value).toBeNull();
    control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('works with ngModel', async () => {
    @Component({
      imports: [FxDatePicker, FormsModule],
      template: `<fx-datepicker [(ngModel)]="date" />`,
    })
    class ModelHost {
      date: Date | null = new Date(2026, 2, 5);
    }
    const fixture = TestBed.createComponent(ModelHost);
    await fixture.whenStable();
    await fixture.whenStable(); // ngModel writes its value asynchronously
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('03/05/2026');
    input.value = '03/06/2026';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.date).toEqual(new Date(2026, 2, 6));
  });

  it('works with Signal Forms (value, touched, invalid state)', async () => {
    @Component({
      imports: [FxDatePicker, FormField],
      template: `<fx-datepicker [formField]="f.date" />`,
    })
    class SignalHost {
      readonly model = signal<{ date: Date | null }>({ date: new Date(2026, 2, 5) });
      readonly f = form(this.model, (p) => required(p.date));
    }
    const fixture = TestBed.createComponent(SignalHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('03/05/2026');

    input.value = '03/06/2026';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model().date).toEqual(new Date(2026, 2, 6));
    expect(host.f.date().touched()).toBe(true);

    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model().date).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps unparsable text invalid with Signal Forms (the echoed null must not reset it)', async () => {
    @Component({
      imports: [FxDatePicker, FormField],
      template: `<fx-datepicker [formField]="f.date" />`,
    })
    class SignalHost {
      readonly model = signal<{ date: Date | null }>({ date: new Date(2026, 2, 5) });
      readonly f = form(this.model);
    }
    const fixture = TestBed.createComponent(SignalHost);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'xx';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    await fixture.whenStable();
    expect(input.value).toBe('xx');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
