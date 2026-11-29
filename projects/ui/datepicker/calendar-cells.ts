import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FxCalendarCell } from './calendar-cell';
import { cell, cellMuted, cellText } from './calendar.styles';

/**
 * Month or year view of `fx-calendar`: a 3-column grid of buttons with roving tabindex. Arrow, Home / End and PageUp / PageDown keys
 * emit `move`; the parent updates `active` and moves the focus.
 * @internal
 */
@Component({
  selector: 'fx-calendar-cells',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'grid grid-cols-3 gap-1',
    role: 'group',
    '[attr.aria-labelledby]': 'labelledBy()',
    '(keydown)': 'onKeydown($event)',
  },
  templateUrl: './calendar-cells.html',
})
export class FxCalendarCells {
  protected readonly cellClass = cell;
  protected readonly mutedClass = cellMuted;
  protected readonly textClass = cellText;

  readonly cells = input.required<FxCalendarCell[]>();
  /** `value` of the cell that is in the tab order. */
  readonly active = input.required<number>();
  /** Cells a PageUp / PageDown moves by: 12 months or 10 years. */
  readonly page = input.required<number>();
  /** Id of the element that names the group (the calendar title). */
  readonly labelledBy = input<string | null>(null);
  readonly selected = output<number>();
  /** Keyboard navigation by the given number of cells. */
  readonly move = output<number>();

  protected onKeydown(event: KeyboardEvent): void {
    const active = this.active();
    // Home / End go to the first / last cell of the period (not to the muted cells of the neighbours).
    const own = this.cells().filter((cell) => !cell.muted);
    const delta = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -3,
      ArrowDown: 3,
      Home: own[0].value - active,
      End: own[own.length - 1].value - active,
      PageUp: -this.page(),
      PageDown: this.page(),
    }[event.key];
    if (delta !== undefined) {
      event.preventDefault();
      this.move.emit(delta);
    }
  }
}
