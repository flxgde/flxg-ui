import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Placeholder shown while content loads.
 *
 * ```html
 * <fx-skeleton width="60%" />
 * <fx-skeleton shape="circle" size="3rem" />
 * ```
 *
 * CSS variables: `--fx-skeleton-bg`, `--fx-skeleton-radius`.
 */
@Component({
  selector: 'fx-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': 'classes()',
    '[style.width]': 'size() ?? width()',
    '[style.height]': 'size() ?? height()',
    '[style.border-radius]': 'borderRadius()',
  },
  template: '',
})
export class FxSkeleton {
  /** Any CSS length. */
  readonly width = input('100%');
  /** Any CSS length. */
  readonly height = input('1rem');
  /** Width and height at once (wins over both). */
  readonly size = input<string>();
  readonly shape = input<'rectangle' | 'circle'>('rectangle');
  /** `pulse` fades in and out (not for users who prefer reduced motion). */
  readonly animation = input<'pulse' | 'none'>('pulse');
  /** Any CSS border radius; defaults to the theme radius. */
  readonly borderRadius = input<string>();

  protected readonly classes = computed(() =>
    [
      'block bg-[var(--fx-skeleton-bg,var(--fx-bg-emphasis))]',
      this.shape() === 'circle'
        ? 'rounded-full'
        : 'rounded-[var(--fx-skeleton-radius,var(--fx-radius))]',
      this.animation() === 'pulse' ? 'animate-pulse motion-reduce:animate-none' : '',
    ].join(' '),
  );
}
