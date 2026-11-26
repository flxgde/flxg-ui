import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  TemplateRef,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FxDialogLayout } from './dialog-layout';
import { DIALOG_BACKDROP, DIALOG_PANEL } from './dialog.styles';
import { FxTemplateDialog } from './template-dialog';

/**
 * Dialog declared in the template of its parent, the `<p-dialog [(visible)]>` replacement.
 *
 * **Discouraged:** prefer a component opened with `FxDialog` (typed data and result, no dialog
 * markup in the parent's template, content is only created when opened). Use the inline dialog
 * when moving the content out is not worth it. Its content is created together with the parent,
 * even while the dialog is closed.
 *
 * ```html
 * <fx-inline-dialog [(visible)]="open" header="Edit user" width="28rem">
 *   <input fxInput />
 *   <div fxDialogFooter><button fxButton (click)="open.set(false)">Close</button></div>
 * </fx-inline-dialog>
 * ```
 *
 * CSS variables: `--fx-dialog-padding`, `--fx-overlay-radius`.
 */
@Component({
  selector: 'fx-inline-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDialogLayout],
  host: { class: 'hidden' },
  template: `
    <ng-template #dialog>
      <fx-dialog [header]="header()" [closable]="closable()">
        <ng-content />
        <ng-content select="[fxDialogFooter]" />
      </fx-dialog>
    </ng-template>
  `,
})
export class FxInlineDialog {
  /** Whether the dialog is open. Set to `false` by Escape, backdrop click and the × button. */
  readonly visible = model(false);
  /** Title, also the dialog's accessible name. */
  readonly header = input<string>();
  /** Show the close (×) button. */
  readonly closable = input(true, { transform: booleanAttribute });
  /** Escape closes the dialog. */
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  /** A click on the backdrop closes the dialog. */
  readonly dismissableMask = input(false, { transform: booleanAttribute });
  /** CSS width (max. viewport − 2rem). */
  readonly width = input('32rem');
  /** Emits after the dialog opened. */
  readonly shown = output<void>();
  /** Emits after the dialog closed. */
  readonly hidden = output<void>();

  private readonly template = viewChild<TemplateRef<unknown>>('dialog');

  constructor() {
    new FxTemplateDialog(inject(Injector)).sync(
      this.visible,
      this.template,
      () => ({
        width: this.width(),
        maxWidth: 'calc(100vw - 2rem)',
        panelClass: DIALOG_PANEL,
        backdropClass: DIALOG_BACKDROP,
        closeOnEscape: this.closeOnEscape(),
        closeOnBackdrop: this.dismissableMask(),
      }),
      { shown: () => this.shown.emit(), hidden: () => this.hidden.emit() },
    );
  }
}
