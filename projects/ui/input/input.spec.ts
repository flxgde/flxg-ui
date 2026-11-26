import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { FX_FIELD_CONTROL } from '@flxg/ui';
import { FxInput } from './input';

function fieldOf(fixture: ComponentFixture<unknown>, selector: string) {
  const debug = fixture.debugElement.query(By.css(selector));
  return {
    el: debug.nativeElement as HTMLInputElement,
    state: debug.injector.get(FX_FIELD_CONTROL),
  };
}

describe('FxInput field contract', () => {
  it('reports filled for typing, ngModel, reactive forms and Signal Forms', async () => {
    @Component({
      imports: [FxInput, FormsModule, ReactiveFormsModule, FormField],
      template: `
        <input fxInput id="plain" />
        <input fxInput id="model" [(ngModel)]="text" />
        <input fxInput id="reactive" [formControl]="ctrl" />
        <input fxInput id="signal" [formField]="f.name" />
      `,
    })
    class Host {
      text = 'initial';
      ctrl = new FormControl('initial');
      readonly model = signal({ name: 'initial' });
      f = form(this.model);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const plain = fieldOf(fixture, '#plain');
    expect(plain.state.filled()).toBe(false);
    plain.el.value = 'typed';
    plain.el.dispatchEvent(new Event('input'));
    expect(plain.state.filled()).toBe(true);

    expect(fieldOf(fixture, '#model').state.filled()).toBe(true);
    expect(fieldOf(fixture, '#signal').state.filled()).toBe(true);
    const reactive = fieldOf(fixture, '#reactive');
    expect(reactive.state.filled()).toBe(true);
    fixture.componentInstance.ctrl.setValue('');
    await fixture.whenStable();
    expect(reactive.state.filled()).toBe(false);
  });

  it('reports focused while the element has focus', async () => {
    @Component({ imports: [FxInput], template: `<input fxInput />` })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const { el, state } = fieldOf(fixture, 'input');
    expect(state.focused()).toBe(false);
    el.dispatchEvent(new Event('focus'));
    expect(state.focused()).toBe(true);
    el.dispatchEvent(new Event('blur'));
    expect(state.focused()).toBe(false);
  });
});
