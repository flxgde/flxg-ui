import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxProgressbar } from '@flxgde/ui/progressbar';

@Component({
  selector: 'sc-progressbar-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxProgressbar, FxButton],
  template: `
    <div class="flex w-full flex-col gap-4">
      <fx-progressbar [value]="progress()" aria-label="Upload" />
      <div class="flex gap-2">
        <button fxButton variant="outlined" (click)="add(-10)">-10</button>
        <button fxButton variant="outlined" (click)="add(10)">+10</button>
      </div>
    </div>
  `,
})
export class ProgressbarBasicExample {
  protected readonly progress = signal(40);

  protected add(delta: number): void {
    this.progress.update((value) => Math.min(100, Math.max(0, value + delta)));
  }
}
