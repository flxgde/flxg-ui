import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBlockUi } from '@flxgde/ui/block-ui';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-block-ui-page-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBlockUi, FxButton],
  template: `
    <button fxButton variant="outlined" (click)="run()">Block page</button>
    <fx-block-ui fullScreen [blocked]="exporting()" />
  `,
})
export class BlockUiPageExample {
  protected readonly exporting = signal(false);

  protected run(): void {
    this.exporting.set(true);
    setTimeout(() => this.exporting.set(false), 2000);
  }
}
