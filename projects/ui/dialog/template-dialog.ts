import { Dialog, DialogConfig, DialogRef } from '@angular/cdk/dialog';
import {
  DestroyRef,
  Injector,
  ModelSignal,
  Signal,
  TemplateRef,
  effect,
  untracked,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { DIALOG_AUTOFOCUS, fxFocusDialogFallback } from './dialog-focus';
import { fxAnimateDialogLeave } from './dialog-leave';
import { FxDialogRef } from './dialog-ref';

/** CDK dialog options plus the dismiss behavior `FxTemplateDialog` implements itself. */
export interface FxTemplateDialogConfig extends Partial<DialogConfig<unknown, DialogRef>> {
  /** Escape closes the dialog (default `true`). */
  closeOnEscape?: boolean;
  /** A click on the backdrop closes the dialog (default `false`). */
  closeOnBackdrop?: boolean;
}

/** Callbacks fired after the dialog was opened / closed. */
export interface FxTemplateDialogHooks {
  shown?: () => void;
  hidden?: () => void;
}

/**
 * Internal helper behind `fx-inline-dialog` and `fx-drawer`: opens a template as CDK dialog while a
 * `visible` model is `true` and writes `false` back when the CDK closes it (two-way `[(visible)]`).
 * Create it in the host's constructor: `new FxTemplateDialog(inject(Injector))`.
 */
export class FxTemplateDialog {
  private readonly dialog: Dialog;
  private ref: DialogRef | null = null;
  private destroyed = false;
  private closeNow?: () => void;

  constructor(private readonly injector: Injector) {
    this.dialog = injector.get(Dialog);
    injector.get(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.closeNow?.();
    });
  }

  /** Keeps the dialog in sync with `visible`; `config` is read each time the dialog opens. */
  sync(
    visible: ModelSignal<boolean>,
    template: Signal<TemplateRef<unknown> | undefined>,
    config: () => FxTemplateDialogConfig,
    hooks: FxTemplateDialogHooks = {},
  ): void {
    effect(
      () => {
        const show = visible();
        const tpl = template();
        untracked(() => {
          if (!show) this.ref?.close();
          else if (tpl && !this.ref) this.open(visible, tpl, config(), hooks);
        });
      },
      { injector: this.injector },
    );
  }

  private open(
    visible: ModelSignal<boolean>,
    template: TemplateRef<unknown>,
    config: FxTemplateDialogConfig,
    hooks: FxTemplateDialogHooks,
  ): void {
    const { closeOnEscape = true, closeOnBackdrop = false, ...cdkConfig } = config;
    let fxRef: FxDialogRef | undefined;
    const ref = this.dialog.open(template, {
      ariaModal: true,
      ...cdkConfig,
      autoFocus: cdkConfig.autoFocus ?? DIALOG_AUTOFOCUS,
      // Escape and backdrop are handled below: the CDK ties both to one flag.
      disableClose: true,
      injector: this.injector,
      providers: (cdkRef) => {
        fxRef = new FxDialogRef(cdkRef);
        return [{ provide: FxDialogRef, useValue: fxRef }];
      },
    });
    if (!cdkConfig.autoFocus) fxFocusDialogFallback(ref, this.injector);
    // The dialog counts as closed when the leave starts: `visible`, `hidden` and `this.ref` are updated then, so
    // a reopen during the animation opens a fresh dialog. The CDK's `closed` follows after the animation.
    // Escape subscription: ended when the leave starts, the overlay stays attached while it fades out and would
    // swallow the next Escape (the CDK sends keys only to the topmost overlay with subscribers).
    let escape: Subscription | undefined;
    this.closeNow = fxAnimateDialogLeave(ref, () => {
      escape?.unsubscribe();
      fxRef?.markClosing();
      if (this.ref === ref) this.ref = null;
      if (this.destroyed) return;
      if (visible()) visible.set(false);
      hooks.hidden?.();
    });
    this.ref = ref;
    if (closeOnEscape) {
      escape = ref.keydownEvents.subscribe((event) => {
        if (event.key !== 'Escape' || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        ref.close();
      });
    }
    if (closeOnBackdrop) this.dismissOnBackdrop(ref);
    ref.closed.subscribe(() => {
      if (this.ref === ref) this.ref = null;
    });
    hooks.shown?.();
  }

  /**
   * Backdrop click closes the dialog, unless it only dismisses a popup of a control inside (select list,
   * date picker, ...). The popup closes on the same click before our handler runs, so the expanded
   * state is captured on `pointerdown`.
   */
  private dismissOnBackdrop(ref: DialogRef): void {
    const expanded = () => !!ref.overlayRef.overlayElement.querySelector('[aria-expanded="true"]');
    let wasExpanded: boolean | null = null;
    ref.overlayRef.backdropElement?.addEventListener(
      'pointerdown',
      () => (wasExpanded = expanded()),
    );
    ref.backdropClick.subscribe(() => {
      const popupOpen = wasExpanded ?? expanded();
      wasExpanded = null;
      if (!popupOpen) ref.close();
    });
  }
}
