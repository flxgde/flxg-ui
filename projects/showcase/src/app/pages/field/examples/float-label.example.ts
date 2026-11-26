import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxFloatLabel } from '@flxg/ui/field';
import { FxInput } from '@flxg/ui/input';

@Component({
  selector: 'sc-field-float-label-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxFloatLabel, FxInput],
  template: `
    <div class="flex flex-wrap gap-8 pt-6">
      @for (v of variants; track v) {
        <fx-float-label [variant]="v">
          <input
            fxInput
            [id]="'float-' + v"
            [ngModel]="names()[v]"
            (ngModelChange)="setName(v, $event)"
          />
          <label [for]="'float-' + v">Name ({{ v }})</label>
        </fx-float-label>
      }
    </div>
  `,
})
export class FieldFloatLabelExample {
  // variant: 'over' (default) | 'in' | 'on'
  protected readonly variants = ['over', 'in', 'on'] as const;
  protected readonly names = signal({ over: '', in: '', on: 'Ada' });

  protected setName(variant: 'over' | 'in' | 'on', value: string): void {
    this.names.update((n) => ({ ...n, [variant]: value }));
  }
}
