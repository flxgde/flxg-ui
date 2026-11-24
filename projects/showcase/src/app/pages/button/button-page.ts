import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBadge } from '@flxg/ui/badge';
import { FxButton } from '@flxg/ui/button';
import { SC_DOC } from '../../shared';
import { BUTTON_CODE, BUTTON_API } from './button-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxBadge],
  templateUrl: './button-page.html',
})
export default class ButtonPage {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly busy = signal(false);

  protected simulate(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1500);
  }

  protected readonly code = BUTTON_CODE;

  protected readonly api = BUTTON_API;
}
