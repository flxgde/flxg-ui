import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxProgressbar } from '@flxg/ui/progressbar';
import { SC_DOC } from '../../shared';
import { PROGRESSBAR_API, PROGRESSBAR_CODE } from './progressbar-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxProgressbar, FxButton],
  templateUrl: './progressbar-page.html',
})
export default class ProgressbarPage {
  protected readonly progress = signal(40);

  protected readonly code = PROGRESSBAR_CODE;
  protected readonly api = PROGRESSBAR_API;

  protected add(delta: number): void {
    this.progress.update((value) => Math.min(100, Math.max(0, value + delta)));
  }
}
