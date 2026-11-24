import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxDialogRef } from './dialog-ref';
import { FxDialogLayout } from './dialog-layout';
import { FxDialog } from './dialog.service';
import { injectDialogData } from './dialog.types';

@Component({
  imports: [FxDialogLayout],
  template: `<fx-dialog header="Edit {{ data.name }}"
    ><button (click)="ref.close('saved')">Save</button></fx-dialog
  >`,
})
class EditDialog {
  readonly data = injectDialogData<{ name: string }>();
  readonly ref = inject(FxDialogRef<string>);
}

describe('FxDialog', () => {
  it('passes data, labels the dialog by its header and resolves with the result', async () => {
    const ref = TestBed.inject(FxDialog).open<EditDialog, { name: string }, string>(EditDialog, {
      data: { name: 'Ada' },
    });
    TestBed.tick();
    const dialog = document.querySelector<HTMLElement>('[role=dialog]')!;
    const title = document.getElementById(dialog.getAttribute('aria-labelledby')!)!;
    expect(title.textContent).toContain('Edit Ada');

    dialog.querySelector<HTMLButtonElement>('button:not([aria-label])')!.click();
    expect(await ref.closed).toBe('saved');
    expect(ref.result()).toBe('saved');
  });

  it('resolves undefined when dismissed with Escape', async () => {
    const ref = TestBed.inject(FxDialog).open(EditDialog, { data: { name: 'Ada' } });
    TestBed.tick();
    document
      .querySelector('[role=dialog]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    expect(await ref.closed).toBeUndefined();
  });
});
