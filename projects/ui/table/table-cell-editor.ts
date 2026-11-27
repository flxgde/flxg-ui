import { ChangeDetectionStrategy, Component, contentChild, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FxCellInput } from './table-cell-input';
import { FxCellOutput } from './table-cell-output';
import { FxEditableCell } from './table-editable-cell';

/**
 * Content of a `td[fxEditableCell]` (PrimeNG: `p-cellEditor`): shows the `fxCellInput` template while the cell is
 * being edited, else the `fxCellOutput` template (plain content, no interactive elements).
 *
 * ```html
 * <fx-cell-editor>
 *   <ng-template fxCellInput><input fxInput [(ngModel)]="user.name" /></ng-template>
 *   <ng-template fxCellOutput>{{ user.name }}</ng-template>
 * </fx-cell-editor>
 * ```
 */
@Component({
  selector: 'fx-cell-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  template: `
    @if (cell.editing()) {
      <ng-container *ngTemplateOutlet="input()?.template ?? null" />
    } @else {
      <ng-container *ngTemplateOutlet="output()?.template ?? null" />
    }
  `,
})
export class FxCellEditor {
  protected readonly cell = inject(FxEditableCell);
  protected readonly input = contentChild(FxCellInput);
  protected readonly output = contentChild(FxCellOutput);
}
