import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FxCalendarCell } from './calendar-cell';
import { cell, cellMuted } from './calendar.styles';

/**
 * Month or year view of `fx-calendar`: a 3-column grid of buttons with roving tabindex. Arrow keys emit `move`
 * (±1 / ±3); the parent updates `active` and moves the focus.
 * @internal
 */
@Component({
  selector: 'fx-calendar-cells',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid grid-cols-3 gap-1', role: 'group', '(keydown)': 'onKeydown($event)' },
  template: `
    @for (cell of cells(); track cell.value) {
      <button
        type="button"
        [class]="cellClass + (cell.muted ? ' ' + mutedClass : '')"
        [attr.aria-pressed]="cell.selected"
        [attr.aria-current]="cell.current ? 'true' : null"
        [attr.aria-label]="cell.ariaLabel ?? null"
        [tabindex]="cell.value === active() ? 0 : -1"
        [disabled]="cell.disabled"
        (click)="picked.emit(cell.value)"
      >
        {{ cell.label }}
      </button>
    }
  `,
})
export class FxCalendarCells {
  protected readonly cellClass = cell;
  protected readonly mutedClass = cellMuted;

  readonly cells = input.required<FxCalendarCell[]>();
  /** `value` of the cell that is in the tab order. */
  readonly active = input.required<number>();
  readonly picked = output<number>();
  /** Keyboard navigation by the given number of cells. */
  readonly move = output<number>();

  protected onKeydown(event: KeyboardEvent): void {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[event.key];
    if (delta !== undefined) {
      event.preventDefault();
      this.move.emit(delta);
    }
  }
}
