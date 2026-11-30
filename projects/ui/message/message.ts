import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  booleanAttribute,
  computed,
  effect,
  inject,
  ElementRef,
  input,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { FxSeverity, FxSize, injectFxConfig } from '@flxgde/ui';
import { FX_SEVERITY_VARS, fxLeave, FxStatusIcon } from '@flxgde/ui/private';
import { fxMoveFocusOut } from './message-focus';
import {
  FxMessageVariant,
  MESSAGE_BASE,
  MESSAGE_PADDING,
  MESSAGE_SIZES,
  MESSAGE_VARIANTS,
} from './message.styles';

/**
 * Inline message, e.g. a notice in a form or a validation error below a field. Hides itself when
 * closed or after `life` milliseconds. `warn` and `danger` are announced as alerts.
 *
 * ```html
 * <fx-message severity="success" closable>Saved</fx-message>
 * <fx-message severity="danger" variant="simple" size="sm">Name is required</fx-message>
 * <fx-message><i fxMessageIcon class="pi pi-info-circle"></i>Custom icon</fx-message>
 * ```
 *
 * CSS variables: `--fx-message-radius`.
 */
@Component({
  selector: 'fx-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxStatusIcon],
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'visible() ? role() : null',
    '[attr.hidden]': 'visible() ? null : ""',
  },
  templateUrl: './message.html',
})
export class FxMessage {
  protected readonly config = injectFxConfig();

  readonly severity = input<FxSeverity>('info');
  /** `simple` has no box – just colored text (validation errors). */
  readonly variant = input<FxMessageVariant>('subtle');
  readonly size = input<FxSize>('md');
  /** Text, alternative to projected content. */
  readonly text = input<string>();
  /** Show the severity icon; project `[fxMessageIcon]` to replace it. */
  readonly icon = input(true, { transform: booleanAttribute });
  readonly closable = input(false, { transform: booleanAttribute });
  /** Hides the message after this many ms; `0` keeps it. */
  readonly life = input(0, { transform: numberAttribute });
  /** Emitted when the message is closed by the button or by `life`, after its fade-out (so `@if` on this event does not cut the animation). */
  readonly closed = output();

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private leaving = false;
  protected readonly visible = signal(true);
  protected readonly role = computed(() =>
    this.severity() === 'warn' || this.severity() === 'danger' ? 'alert' : 'status',
  );
  protected readonly classes = computed(() =>
    this.visible()
      ? [
          MESSAGE_BASE,
          MESSAGE_SIZES[this.size()],
          this.variant() === 'simple' ? '' : MESSAGE_PADDING[this.size()],
          MESSAGE_VARIANTS[this.variant()],
          FX_SEVERITY_VARS[this.severity()],
        ].join(' ')
      : 'hidden',
  );

  constructor() {
    effect((onCleanup) => {
      const life = this.life();
      if (!life || !this.visible()) return;
      const timer = setTimeout(() => this.close(), life);
      onCleanup(() => clearTimeout(timer));
    });
  }

  close(): void {
    if (!this.visible() || this.leaving) return;
    this.leaving = true;
    fxMoveFocusOut(this.host.nativeElement, this.document);
    fxLeave(
      [this.host.nativeElement],
      () => {
        this.visible.set(false);
        this.closed.emit();
      },
      { inert: false },
    );
  }
}
