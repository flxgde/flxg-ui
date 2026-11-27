import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FxInput } from '@flxg/ui/input';
import { FxFloatLabel } from './float-label';

describe('FxFloatLabel', () => {
  it('is active while focused or filled and rests when empty and blurred', async () => {
    @Component({
      imports: [FxFloatLabel, FxInput],
      template: `<fx-float-label><input fxInput id="a" /><label for="a">A</label></fx-float-label>`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const label: HTMLElement = fixture.nativeElement.querySelector('fx-float-label');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const active = () => label.hasAttribute('data-active');
    expect(active()).toBe(false);

    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(active()).toBe(true);

    input.value = 'typed';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(active()).toBe(true);

    input.value = '';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(active()).toBe(false);
  });

  it('is active on load when ngModel already has a value', async () => {
    @Component({
      imports: [FxFloatLabel, FxInput, FormsModule],
      template: `<fx-float-label
        ><input fxInput id="b" [(ngModel)]="name" /><label for="b">B</label></fx-float-label
      >`,
    })
    class Host {
      name = 'Ada';
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('fx-float-label').hasAttribute('data-active')).toBe(
      true,
    );
  });

  it('works with a textarea and keeps the label connected', async () => {
    @Component({
      imports: [FxFloatLabel, FxInput, FormsModule],
      template: `<fx-float-label variant="in">
        <textarea fxInput id="t" [(ngModel)]="text"></textarea
        ><label for="t">T</label></fx-float-label
      >`,
    })
    class Host {
      text = '';
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const label: HTMLElement = fixture.nativeElement.querySelector('fx-float-label');
    const area: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    const active = () => label.hasAttribute('data-active');
    expect(active()).toBe(false);
    expect(label.querySelector('label')?.getAttribute('for')).toBe(area.id);

    area.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(active()).toBe(true);

    area.value = 'line 1\nline 2';
    area.dispatchEvent(new Event('input'));
    area.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(active()).toBe(true);

    area.value = '';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(active()).toBe(false);
  });
});
