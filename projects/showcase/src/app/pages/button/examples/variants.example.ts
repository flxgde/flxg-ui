import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-button-variants-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    @for (severity of severities; track severity) {
      <button fxButton variant="outlined" [severity]="severity">{{ severity }}</button>
    }
    <div class="basis-full"></div>
    @for (severity of severities; track severity) {
      <button fxButton variant="text" [severity]="severity">{{ severity }}</button>
    }
  `,
})
export class ButtonVariantsExample {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
}
