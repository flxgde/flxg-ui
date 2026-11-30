import { CdkDialogContainer } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { injectId } from '@flxg/ui/private';
import { FxDialogRef } from './dialog-ref';

/**
 * Standard dialog layout: header with title + close button, scrollable body, footer slot.
 * The header automatically becomes the dialog's accessible name.
 *
 * ```html
 * <fx-dialog header="Edit user">
 *   …
 *   <div fxDialogFooter><button fxButton (click)="ref.close(true)">Save</button></div>
 * </fx-dialog>
 * ```
 *
 * CSS variables: `--fx-dialog-padding`.
 */
@Component({
  selector: 'fx-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex max-h-full min-h-0 w-full flex-col' },
  templateUrl: './dialog-layout.html',
})
export class FxDialogLayout {
  protected readonly config = injectFxConfig();
  protected readonly ref = inject(FxDialogRef);
  protected readonly headerId = injectId('dialog-title');

  readonly header = input<string>();
  /** Show the close (×) button. */
  readonly closable = input(true, { transform: booleanAttribute });

  constructor() {
    // Register with the CDK container and set the attribute right away: the container's host
    // binding has already run, and zoneless apps may not trigger another change detection.
    inject(CdkDialogContainer, { optional: true })?._addAriaLabelledBy(this.headerId);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      if (this.header()) {
        host.closest('[role=dialog]')?.setAttribute('aria-labelledby', this.headerId);
      }
    });
  }
}
