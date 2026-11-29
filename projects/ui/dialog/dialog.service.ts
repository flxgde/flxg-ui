import { Dialog } from '@angular/cdk/dialog';
import { Injectable, Injector, Type, inject } from '@angular/core';
import { DIALOG_AUTOFOCUS, fxFocusDialogFallback } from './dialog-focus';
import { fxAnimateDialogLeave } from './dialog-leave';
import { FxDialogRef } from './dialog-ref';
import { DIALOG_BACKDROP, DIALOG_PANEL } from './dialog.styles';
import { FxDialogConfig } from './dialog.types';

/**
 * Opens any component as modal dialog (focus trap, Escape, backdrop, focus restore via CDK).
 * Use `<fx-dialog header="…">` as the component's root for the standard layout.
 *
 * ```ts
 * const ref = inject(FxDialog).open<EditUser, User, boolean>(EditUser, { data: user });
 * if (await ref.closed) { … }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class FxDialog {
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);

  open<C, D = unknown, R = unknown>(
    component: Type<C>,
    config: FxDialogConfig<D> = {},
  ): FxDialogRef<R> {
    let ref!: FxDialogRef<R>;
    const cdkRef = this.dialog.open<R, D, C>(component, {
      data: config.data,
      width: config.width ?? '32rem',
      maxWidth: 'calc(100vw - 2rem)',
      disableClose: config.disableClose,
      ariaLabel: config.ariaLabel,
      ariaModal: true,
      autoFocus: config.autoFocus ?? DIALOG_AUTOFOCUS,
      panelClass: DIALOG_PANEL,
      backdropClass: DIALOG_BACKDROP,
      providers: (cdkRef) => {
        ref = new FxDialogRef<R>(cdkRef);
        return [{ provide: FxDialogRef, useValue: ref }];
      },
    });
    if (!config.autoFocus) fxFocusDialogFallback(cdkRef, this.injector);
    fxAnimateDialogLeave(cdkRef, this.injector, () => ref.markClosing());
    return ref;
  }

  closeAll(): void {
    this.dialog.closeAll();
  }
}
