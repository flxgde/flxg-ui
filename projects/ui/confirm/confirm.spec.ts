import { TestBed } from '@angular/core/testing';
import { FxConfirm } from './confirm.service';

describe('FxConfirm', () => {
  const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('[role=dialog] button')];

  it('resolves true on accept and false on reject', async () => {
    const confirm = TestBed.inject(FxConfirm);

    const accepted = confirm.confirm({ message: 'Delete?', acceptLabel: 'Yes', rejectLabel: 'No' });
    TestBed.tick();
    buttons()
      .find((b) => b.textContent?.includes('Yes'))!
      .click();
    expect(await accepted).toBe(true);

    const rejected = confirm.confirm({ message: 'Delete?', acceptLabel: 'Yes', rejectLabel: 'No' });
    TestBed.tick();
    buttons()
      .find((b) => b.textContent?.includes('No'))!
      .click();
    expect(await rejected).toBe(false);
  });
});
