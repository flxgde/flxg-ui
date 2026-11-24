import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FX_SEVERITY_VARS, FxStatusIcon, injectFxConfig } from '@flxg/ui';
import { TOAST_ITEM } from './toast.styles';
import { FxToastMessage } from './toast.types';

/** A single toast. Rendered by the toast container – not meant to be used directly. */
@Component({
  selector: 'fx-toast-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxStatusIcon],
  host: { '[class]': 'classes()' },
  templateUrl: './toast-item.html',
})
export class FxToastItem {
  protected readonly config = injectFxConfig();

  readonly message = input.required<FxToastMessage>();
  readonly dismiss = output();

  protected readonly classes = computed(
    () => `${TOAST_ITEM} ${FX_SEVERITY_VARS[this.message().severity]}`,
  );
}
