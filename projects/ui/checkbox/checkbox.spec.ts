import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FxCheckbox } from './checkbox';

describe('FxCheckbox', () => {
  it('toggles the bound form value and treats null as unchecked', async () => {
    @Component({
      imports: [FxCheckbox, ReactiveFormsModule],
      template: `<fx-checkbox [formControl]="ctrl">Label</fx-checkbox>`,
    })
    class Host {
      ctrl = new FormControl<boolean | null>(false);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const { ctrl } = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    fixture.nativeElement.querySelector('label').click();
    await fixture.whenStable();
    expect(ctrl.value).toBe(true);
    expect(input.checked).toBe(true);

    ctrl.reset();
    await fixture.whenStable();
    expect(input.checked).toBe(false);
  });

  it('clears indeterminate when the user toggles', async () => {
    @Component({
      imports: [FxCheckbox],
      template: `<fx-checkbox [(indeterminate)]="mixed" />`,
    })
    class Host {
      readonly mixed = signal(true);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('input').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mixed()).toBe(false);
  });
});
