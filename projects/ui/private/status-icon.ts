import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FxSeverity } from '@flxgde/ui';
import { FX_SEVERITY_VARS } from './severity-vars';

/** Icon path per severity (16×16 viewBox, stroked). `primary` and `secondary` use the info icon. */
export const FX_STATUS_ICONS: Record<FxSeverity, string> = {
  success: 'M3.5 8.5l3 3 6-6.5',
  info: 'M8 7v4.5M8 4.5v.01',
  warn: 'M8 4.5v4M8 11.5v.01',
  danger: 'M5 5l6 6M11 5l-6 6',
  primary: 'M8 7v4.5M8 4.5v.01',
  secondary: 'M8 7v4.5M8 4.5v.01',
};

/**
 * Round severity icon shared by message and toast. Shared building block, not part of the
 * documented API.
 *
 * ```html
 * <fx-status-icon severity="success" />
 * ```
 */
@Component({
  selector: 'fx-status-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()', 'aria-hidden': 'true' },
  template: `
    <svg class="size-full" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.5" />
      <path
        [attr.d]="path()"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  `,
})
export class FxStatusIcon {
  readonly severity = input<FxSeverity>('info');

  protected readonly path = computed(() => FX_STATUS_ICONS[this.severity()]);
  protected readonly classes = computed(
    () => `inline-block size-4 shrink-0 text-(--_fx-c-text) ${FX_SEVERITY_VARS[this.severity()]}`,
  );
}
