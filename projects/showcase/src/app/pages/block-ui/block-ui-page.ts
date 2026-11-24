import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBlockUi } from '@flxg/ui/block-ui';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { SC_DOC } from '../../shared';
import { BLOCK_UI_API, BLOCK_UI_CODE } from './block-ui-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxBlockUi, FxButton, FxInput],
  templateUrl: './block-ui-page.html',
})
export default class BlockUiPage {
  protected readonly saving = signal(false);
  protected readonly savingText = signal(false);
  protected readonly exporting = signal(false);

  protected readonly code = BLOCK_UI_CODE;
  protected readonly api = BLOCK_UI_API;

  protected run(flag: { set(value: boolean): void }, ms = 2000): void {
    flag.set(true);
    setTimeout(() => flag.set(false), ms);
  }
}
