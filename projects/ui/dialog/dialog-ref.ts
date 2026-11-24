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

  /** Resolves with the result when the dialog closes (`undefined` if dismissed). */
  readonly closed: Promise<R | undefined>;
  /** Result as signal, `undefined` until closed with a value. */
  readonly result: Signal<R | undefined> = this._result.asReadonly();
  readonly isOpen: Signal<boolean> = this._open.asReadonly();

  constructor(private readonly cdkRef: Pick<DialogRef<R>, 'closed' | 'close'>) {
    this.closed = firstValueFrom(cdkRef.closed).then((result) => {
      this._result.set(result);
      this._open.set(false);
      return result;
    });
  }

  close(result?: R): void {
    this.cdkRef.close(result);
  }
}
