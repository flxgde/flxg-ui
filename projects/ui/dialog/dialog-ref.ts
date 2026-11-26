import { DialogRef } from '@angular/cdk/dialog';
import { Signal, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/**
 * Handle to an open dialog. Inject it inside the dialog component to close it with a result.
 *
 * ```ts
 * const ref = this.dialog.open(EditUser, { data: user });
 * const saved = await ref.closed; // result or undefined (Escape / backdrop)
 * ```
 */
export class FxDialogRef<R = unknown> {
  private readonly _result = signal<R | undefined>(undefined);
  private readonly _open = signal(true);

  /**
   * Resolves with the result when the dialog is gone, i.e. after its leave animation (up to ~270 ms after
   * `close()`). `isOpen` is already `false` while it fades out.
   */
  readonly closed: Promise<R | undefined>;
  /** Result as signal, `undefined` until closed with a value. */
  readonly result: Signal<R | undefined> = this._result.asReadonly();
  /** `false` as soon as the dialog starts closing (not when the leave animation ended). */
  readonly isOpen: Signal<boolean> = this._open.asReadonly();

  constructor(private readonly cdkRef: Pick<DialogRef<R>, 'closed' | 'close'>) {
    this.closed = firstValueFrom(cdkRef.closed).then((result) => {
      this._result.set(result);
      this._open.set(false);
      return result;
    });
  }

  /** @internal Called when the leave animation starts. */
  markClosing(): void {
    this._open.set(false);
  }

  close(result?: R): void {
    this.cdkRef.close(result);
  }
}
