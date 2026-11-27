import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  contentChild,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { injectFxConfig } from '@flxg/ui';
import { FxInplaceContent } from './inplace-content';
import { FxInplaceDisplay } from './inplace-display';

const FOCUSABLE = 'input, select, textarea, button, a[href], [tabindex]:not([tabindex="-1"])';

/**
 * Display element that turns into editable or detailed content on click and back.
 *
 * ```html
 * <fx-inplace closable>
 *   <ng-template fxInplaceDisplay>Click to edit</ng-template>
 *   <ng-template fxInplaceContent><input fxInput /></ng-template>
 * </fx-inplace>
 * ```
 *
 * The display part is a native button. Activating moves focus into the content; deactivating (close button or
 * Escape, both only with `closable`) returns it to the display button.
 *
 * CSS variables: `--fx-inplace-radius`.
 */
@Component({
  selector: 'fx-inplace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: { class: 'inline-block max-w-full' },
  templateUrl: './inplace.html',
})
export class FxInplace {
  protected readonly config = injectFxConfig();
  private readonly injector = inject(Injector);
  protected readonly displayTpl = contentChild(FxInplaceDisplay);
  protected readonly contentTpl = contentChild(FxInplaceContent);
  private readonly contentEl = viewChild<ElementRef<HTMLElement>>('contentEl');
  private readonly displayEl = viewChild<ElementRef<HTMLElement>>('displayEl');

  /** Whether the content is shown instead of the display part. */
  readonly active = model(false);
  /** Blocks activation. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a close button and lets Escape deactivate. */
  readonly closable = input(false, { transform: booleanAttribute });
  // The alias mirrors PrimeNG's event names; the methods activate()/deactivate() own the plain names.
  /* eslint-disable @angular-eslint/no-output-rename */
  /** Emits when the content was shown by `activate()` or a click. */
  readonly activated = output<void>({ alias: 'activate' });
  /** Emits when the display part was restored by `deactivate()`, the close button or Escape. */
  readonly deactivated = output<void>({ alias: 'deactivate' });
  /* eslint-enable @angular-eslint/no-output-rename */

  /** Shows the content and moves focus into it (no-op while disabled or already active). */
  activate(): void {
    if (this.disabled() || this.active()) return;
    this.active.set(true);
    this.activated.emit();
    afterNextRender(
      () => {
        const host = this.contentEl()?.nativeElement;
        (host?.querySelector<HTMLElement>(FOCUSABLE) ?? host)?.focus();
      },
      { injector: this.injector },
    );
  }

  /** Shows the display part again and returns focus to it. */
  deactivate(): void {
    if (!this.active()) return;
    this.active.set(false);
    this.deactivated.emit();
    afterNextRender(() => this.displayEl()?.nativeElement.focus(), { injector: this.injector });
  }

  protected onEscape(event: Event): void {
    if (!this.closable()) return;
    event.stopPropagation();
    this.deactivate();
  }
}
