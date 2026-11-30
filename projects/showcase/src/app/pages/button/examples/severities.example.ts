import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-button-severities-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    @for (severity of severities; track severity) {
      <button fxButton [severity]="severity">{{ severity }}</button>
    }
  `,
})
export class ButtonSeveritiesExample {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
}
