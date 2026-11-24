import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FxMultiSelect } from './multiselect';

const KEY_CODES: Record<string, number> = { Backspace: 8, ArrowDown: 40 };

function press(element: Element, key: string): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode: KEY_CODES[key], bubbles: true, cancelable: true }),
  );
}

function mount<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  const root: HTMLElement = fixture.nativeElement;
  const overlay = () => document.querySelector('.cdk-overlay-container')!;
  return {
    host: fixture.componentInstance,
    root,
    trigger: () => root.querySelector<HTMLElement>('[role=combobox]')!,
    options: () => Array.from(overlay().querySelectorAll<HTMLElement>('[role=option]')),
    toggleAll: () => overlay().querySelector<HTMLInputElement>('input[type=checkbox]')!,
    stable: async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    },
  };
}

const FRUITS = ['Apple', 'Banana', 'Berry', 'Cherry'];

describe('FxMultiSelect', () => {
  it('toggles options without closing and keeps the value in option order', async () => {
    @Component({
      imports: [FxMultiSelect, FormsModule],
      template: `<fx-multiselect [options]="fruits" [(ngModel)]="value" />`,
    })
    class Host {
      fruits = FRUITS;
      value: string[] = [];
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    t.options()[2].click();
    t.options()[0].click();
    await t.stable();
    expect(t.host.value).toEqual(['Apple', 'Berry']);
    expect(t.trigger().getAttribute('aria-expanded')).toBe('true');
    t.options()[2].click();
    await t.stable();
    expect(t.host.value).toEqual(['Apple']);
  });

  it('toggles only the filtered, enabled options with the header checkbox', async () => {
    @Component({
      imports: [FxMultiSelect, FormsModule],
      template: `<fx-multiselect
        [options]="fruits"
        optionDisabled="off"
        filter
        [(ngModel)]="value"
      />`,
    })
    class Host {
      fruits = [{ label: 'Apple' }, { label: 'Banana' }, { label: 'Berry', off: true }];
      value: unknown[] = [];
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    const input = document.querySelector<HTMLInputElement>(
      '.cdk-overlay-container input[type=text]',
    )!;
    input.value = 'b';
    input.dispatchEvent(new Event('input'));
    await t.stable();
    t.toggleAll().click();
    await t.stable();
    expect(t.host.value).toEqual([t.host.fruits[1]]);
    t.toggleAll().click();
    await t.stable();
    expect(t.host.value).toEqual([]);
  });

  it('disables the rest at selectionLimit and summarizes past maxSelectedLabels', async () => {
    @Component({
      imports: [FxMultiSelect, FormsModule],
      template: `<fx-multiselect
        [options]="fruits"
        [selectionLimit]="3"
        [maxSelectedLabels]="2"
        [(ngModel)]="value"
      />`,
    })
    class Host {
      fruits = FRUITS;
      value: string[] = ['Apple', 'Banana'];
    }
    const t = mount(Host);
    await t.stable();
    expect(t.trigger().textContent).toContain('Apple, Banana');
    t.trigger().click();
    await t.stable();
    t.options()[2].click();
    await t.stable();
    expect(t.options()[3].getAttribute('aria-disabled')).toBe('true');
    expect(t.options()[0].getAttribute('aria-disabled')).toBeNull();
    expect(t.trigger().textContent).toContain('3 items selected');
  });

  it('removes chips without opening the popup and the last value with Backspace', async () => {
    @Component({
      imports: [FxMultiSelect, FormsModule],
      template: `<fx-multiselect [options]="fruits" display="chip" [(ngModel)]="value" />`,
    })
    class Host {
      fruits = FRUITS;
      value: string[] = ['Apple', 'Banana', 'Cherry'];
    }
    const t = mount(Host);
    await t.stable();
    t.root.querySelector<HTMLElement>('fx-chip button')!.click();
    await t.stable();
    expect(t.host.value).toEqual(['Banana', 'Cherry']);
    expect(t.trigger().getAttribute('aria-expanded')).toBe('false');
    press(t.trigger(), 'Backspace');
    await t.stable();
    expect(t.host.value).toEqual(['Banana']);
  });
});
