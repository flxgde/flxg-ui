import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxChip } from './chip';

describe('FxChip', () => {
  it('emits removed for the button and for Delete / Backspace, only when removable', async () => {
    const removed = vi.fn();
    @Component({
      imports: [FxChip],
      template: `
        <fx-chip id="a" label="A" removable (removed)="removed()" />
        <fx-chip id="b" label="B" (removed)="removed()" />
      `,
    })
    class Host {
      removed = removed;
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const chip = (id: string): HTMLElement => fixture.nativeElement.querySelector(`#${id}`);

    chip('a').querySelector('button')!.click();
    expect(removed).toHaveBeenCalledTimes(1);
    chip('a').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    chip('a').dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    expect(removed).toHaveBeenCalledTimes(3);

    chip('b').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    expect(removed).toHaveBeenCalledTimes(3);
    expect(chip('b').querySelector('button')).toBeNull();
  });
});
