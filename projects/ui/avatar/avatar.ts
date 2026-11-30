import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { FxSize } from '@flxgde/ui';

export type FxAvatarSize = FxSize | 'xl';

const SIZES: Record<FxAvatarSize, string> = {
  sm: 'size-6 text-xs',
  md: 'size-8 text-sm',
  lg: 'size-12 text-lg',
  xl: 'size-16 text-2xl',
};

/**
 * Picture, initials or icon of a person or entity. An image that fails to load falls back to the
 * label, or to the projected content (an icon).
 *
 * ```html
 * <fx-avatar image="/me.png" alt="Ada" shape="circle" />
 * <fx-avatar label="AL" size="lg" />
 * <fx-avatar><svg>…</svg></fx-avatar>
 * ```
 *
 * CSS variables: `--fx-avatar-radius` (square shape).
 */
@Component({
  selector: 'fx-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'labelOnly() ? "img" : null',
    '[attr.aria-label]': 'labelOnly() ? label() : null',
  },
  template: `
    @if (showImage()) {
      <img
        class="size-full object-cover"
        [src]="image()"
        [alt]="alt() ?? label() ?? ''"
        (error)="failed.set(true)"
      />
    } @else if (label()) {
      {{ label() }}
    } @else {
      <ng-content />
    }
  `,
})
export class FxAvatar {
  /** Text, usually initials. */
  readonly label = input<string>();
  readonly image = input<string>();
  /** Alt text of the image, defaults to the label. */
  readonly alt = input<string>();
  readonly size = input<FxAvatarSize>('md');
  readonly shape = input<'square' | 'circle'>('square');

  /** Reset whenever the image changes. */
  protected readonly failed = linkedSignal(() => (this.image(), false));
  protected readonly showImage = computed(() => !!this.image() && !this.failed());
  protected readonly labelOnly = computed(() => !this.showImage() && !!this.label());
  protected readonly classes = computed(() =>
    [
      'inline-flex shrink-0 items-center justify-center overflow-hidden bg-fx-bg-emphasis font-medium text-fx-fg align-middle',
      this.shape() === 'circle'
        ? 'rounded-full'
        : 'rounded-[var(--fx-avatar-radius,var(--fx-radius))]',
      SIZES[this.size()],
    ].join(' '),
  );
}
