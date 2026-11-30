import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxFloatLabel, FxIftaLabel } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-float-label-textarea-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxFloatLabel, FxIftaLabel, FxInput],
  template: `
    <div class="flex flex-wrap items-start gap-8 pt-6">
      @for (v of variants; track v) {
        <fx-float-label [variant]="v">
          <textarea fxInput [id]="'note-' + v" rows="3" [(ngModel)]="notes[v]"></textarea>
          <label [for]="'note-' + v">Notes ({{ v }})</label>
        </fx-float-label>
      }
      <fx-ifta-label>
        <textarea fxInput id="note-ifta" rows="3" [(ngModel)]="iftaNote"></textarea>
        <label for="note-ifta">Notes (ifta)</label>
      </fx-ifta-label>
    </div>
  `,
})
export class FieldFloatLabelTextareaExample {
  protected readonly variants = ['over', 'in', 'on'] as const;
  protected readonly notes = { over: '', in: '', on: 'Filled\nin two lines' };
  protected iftaNote = '';
}
