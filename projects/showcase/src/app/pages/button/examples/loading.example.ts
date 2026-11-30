import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-button-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton [loading]="busy()" (click)="simulate()">
      {{ busy() ? 'Saving…' : 'Save (click me)' }}
    </button>
    <button fxButton disabled>Disabled</button>
    <a fxButton href="https://angular.dev" target="_blank" variant="text">Link button</a>
    <a fxButton disabled href="#" variant="text">Disabled link</a>
  `,
})
export class ButtonLoadingExample {
  protected readonly busy = signal(false);

  protected simulate(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1500);
  }
}
