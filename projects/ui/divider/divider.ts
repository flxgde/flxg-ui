import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  DIVIDER_HOST,
  DIVIDER_LINE,
  DIVIDER_LONG,
  DIVIDER_SHORT,
  DIVIDER_TYPE,
  FxDividerAlign,
  FxDividerLayout,
  FxDividerType,
} from './divider.styles';

/**
 * Separates content. Projected content (text, an icon) sits on the line.
 *
 * ```html
 * <fx-divider />
 * <fx-divider type="dashed" align="start">OR</fx-divider>
 * <fx-divider layout="vertical" />
 * ```
 *
 * CSS variables: `--fx-divider-color`.
 */
@Component({
  selector: 'fx-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    '[attr.aria-orientation]': 'layout()',
    '[class]': 'hostClass()',
  },
  template: `
    <span [class]="before()"></span>
    <span class="peer px-3 text-sm text-fx-fg-muted empty:hidden"><ng-content /></span>
    <span [class]="after()"></span>
  `,
})
export class FxDivider {
  readonly layout = input<FxDividerLayout>('horizontal');
  readonly type = input<FxDividerType>('solid');
  /** Where the content sits on the line (`start` = left / top). */
  readonly align = input<FxDividerAlign>('center');

  protected readonly hostClass = computed(() => DIVIDER_HOST[this.layout()]);
  private readonly line = computed(
    () =>
      `${DIVIDER_LINE[this.layout()]} ${DIVIDER_TYPE[this.type()]} border-[color:var(--fx-divider-color,var(--fx-border))]`,
  );
  protected readonly before = computed(
    () => `${this.line()} ${this.align() === 'start' ? DIVIDER_SHORT : DIVIDER_LONG}`,
  );
  /** Without content a single line is enough (`peer-empty`). */
  protected readonly after = computed(
    () =>
      `${this.line()} peer-empty:hidden ${this.align() === 'end' ? DIVIDER_SHORT : DIVIDER_LONG}`,
  );
}
