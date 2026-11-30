import { Component, model, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { FX_FIELD_CONTROL } from './field';
import { FxFormControl, provideFxValueAccessor } from './form-control';

/** Minimal control: the contract below holds for every FxFormControl subclass. */
@Component({
  selector: 'fx-test-control',
  providers: [provideFxValueAccessor(() => TestControl)],
  template: `<input
    [value]="value()"
    [disabled]="isDisabled()"
    [attr.aria-invalid]="errorState() || null"
    [attr.aria-required]="isRequired() || null"
    (input)="set($any($event.target).value)"
    (blur)="markTouched()"
  />`,
})
class TestControl extends FxFormControl<string> {
  readonly value = model('');
  set(v: string): void {
    this.updateValue(v);
  }
}

describe('FxFormControl contract', () => {
  it('syncs value, touched and disabled with reactive forms', async () => {
    @Component({
      imports: [TestControl, ReactiveFormsModule],
      template: `<fx-test-control [formControl]="ctrl" />`,
    })
    class Host {
      ctrl = new FormControl('initial');
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const { ctrl } = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    // form → control
    expect(input.value).toBe('initial');
    ctrl.setValue('from form');
    await fixture.whenStable();
    expect(input.value).toBe('from form');

    // control → form
    input.value = 'typed';
    input.dispatchEvent(new Event('input'));
    expect(ctrl.value).toBe('typed');
    expect(ctrl.dirty).toBe(true);

    input.dispatchEvent(new Event('blur'));
    expect(ctrl.touched).toBe(true);

    ctrl.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});

describe('FxFormControl error state from the bound NgControl', () => {
  it('sets aria-invalid for an invalid and touched reactive control', async () => {
    @Component({
      imports: [TestControl, ReactiveFormsModule],
      template: `<fx-test-control [formControl]="ctrl" />`,
    })
    class Host {
      ctrl = new FormControl('', Validators.required);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    fixture.componentInstance.ctrl.markAsTouched();
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    fixture.componentInstance.ctrl.setValue('ok');
    await fixture.whenStable();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('sets aria-invalid for an invalid and touched ngModel control', async () => {
    @Component({
      imports: [TestControl, FormsModule],
      template: `<fx-test-control [(ngModel)]="text" required />`,
    })
    class Host {
      text = '';
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('FxFormControl required state', () => {
  it('exposes aria-required for Validators.required and the required attribute', async () => {
    @Component({
      imports: [TestControl, ReactiveFormsModule, FormsModule],
      template: `
        <fx-test-control id="reactive" [formControl]="ctrl" />
        <fx-test-control id="plain" [formControl]="optional" />
        <fx-test-control id="attr" required />
      `,
    })
    class Host {
      ctrl = new FormControl('', Validators.required);
      optional = new FormControl('');
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const aria = (id: string) =>
      fixture.nativeElement.querySelector(`#${id} input`).getAttribute('aria-required');
    expect(aria('reactive')).toBe('true');
    expect(aria('plain')).toBeNull();
    expect(aria('attr')).toBe('true');
  });
});

describe('FxFormControl with Signal Forms', () => {
  it('binds value, touched, disabled and the validation state through [formField]', async () => {
    @Component({
      imports: [TestControl, FormField],
      template: `<fx-test-control [formField]="f.name" />`,
    })
    class Host {
      readonly model = signal({ name: 'initial', locked: false });
      readonly f = form(this.model, (p) => {
        required(p.name);
        disabled(p.name, ({ valueOf }) => valueOf(p.locked));
      });
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.value).toBe('initial');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.value = 'typed';
    input.dispatchEvent(new Event('input'));
    expect(host.model().name).toBe('typed');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.f.name().touched()).toBe(true);

    input.value = '';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    host.model.update((m) => ({ ...m, locked: true }));
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});

describe('FxFormControl field contract', () => {
  it('reports filled from the value and focused from focus inside the host', async () => {
    @Component({ imports: [TestControl], template: `<fx-test-control />` })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const debug = fixture.debugElement.children[0];
    const field = debug.injector.get(FX_FIELD_CONTROL);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    expect(field.filled()).toBe(false);
    input.value = 'x';
    input.dispatchEvent(new Event('input'));
    expect(field.filled()).toBe(true);
    debug.componentInstance.value.set(null);
    expect(field.filled()).toBe(false);

    input.dispatchEvent(new Event('focusin', { bubbles: true }));
    expect(field.focused()).toBe(true);
    input.dispatchEvent(new Event('focusout', { bubbles: true }));
    expect(field.focused()).toBe(false);
  });
});
