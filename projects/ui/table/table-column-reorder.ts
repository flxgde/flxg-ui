import {
  DestroyRef,
  Injector,
  Directive,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  output,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { DragRef, moveItemInArray } from '@angular/cdk/drag-drop';
import { FxColumnReorderEvent } from './table-column-reorder-event';
import { orderColumns } from './table-column-order';
import { FxColumnDragLists, FxColumnDrop } from './table-column-drag';
import { FxTableData } from './table-data';

/**
 * Column reorder of `FxTable`: the order lives in `state.columnOrder`. `th[fxReorderableColumn]` cells register
 * their `DragRef` here (see `FxColumnDragLists`).
 */
@Directive()
export abstract class FxTableColumnOrder<T> extends FxTableData<T> {
  /**
   * Lets the user reorder the columns by dragging the header cell or with Alt + Arrow left / right on a focused
   * header. The order is part of `state` (and `stateStorage`). Needs `columns` (config mode, or template mode
   * looping over the `columns` of the header / row template); selection and expansion columns do not move.
   */
  readonly reorderableColumns = input(false, { transform: booleanAttribute });
  /** Emitted after a column moved (drag or keyboard), see `FxColumnReorderEvent`. */
  readonly columnReorder = output<FxColumnReorderEvent>();

  /** `columns` in display order (`state.columnOrder` applied while `reorderableColumns` is on). */
  protected readonly orderedColumns = computed(() =>
    this.reorderableColumns()
      ? orderColumns(this.columns(), this.state()?.columnOrder)
      : this.columns(),
  );
  private readonly announcer = inject(LiveAnnouncer);
  /** The column that was moved by keyboard: its (re-created) header cell takes the focus back. */
  private focusField?: string;
  private readonly drags = new FxColumnDragLists(inject(Injector), (drop) => this.onDrop(drop));

  constructor() {
    super();
    const dir = inject(Directionality);
    this.drags.setDirection(dir.value);
    dir.change.pipe(takeUntilDestroyed()).subscribe((value) => this.drags.setDirection(value));
    inject(DestroyRef).onDestroy(() => this.drags.dispose());
    if (isDevMode()) {
      effect(() => {
        if (this.reorderableColumns() && !this.columns().length) {
          untracked(() =>
            console.warn(
              'fx-table: `reorderableColumns` needs the `columns` input (also in template mode).',
            ),
          );
        }
      });
    }
  }

  /** Whether the header cell of `field` can be dragged: reordering is on and it is a data column. */
  protected isReorderable(field: string): boolean {
    const column = this.columns().find((c) => c.field === field);
    return this.reorderableColumns() && !!column && !column.type;
  }

  /** Adds a header cell as drag item; returns the function that removes it. */
  protected registerColumnDrag(drag: DragRef<string>, cell: HTMLElement): () => void {
    return this.drags.register(drag, cell);
  }

  /** True once for the column moved by keyboard, so its re-rendered header cell can restore the focus. */
  protected takeColumnFocus(field: string): boolean {
    const mine = this.focusField === field;
    if (mine) this.focusField = undefined;
    return mine;
  }

  /** Moves the column `delta` data columns to the left (negative) or right (positive); stops at the ends. */
  protected moveColumn(field: string, delta: number): void {
    const order = this.orderedColumns().map((c) => c.field);
    const from = order.indexOf(field);
    let to = from + delta;
    while (this.orderedColumns()[to]?.type) to += delta;
    if (from < 0 || !this.orderedColumns()[to]) return;
    moveItemInArray(order, from, to);
    this.focusField = field;
    this.commitOrder(order, field);
  }

  private onDrop({ fields, previousIndex, currentIndex }: FxColumnDrop): void {
    moveItemInArray(fields, previousIndex, currentIndex);
    this.commitOrder(fields, fields[currentIndex]);
  }

  private commitOrder(order: string[], field: string): void {
    const before = this.orderedColumns();
    const after = orderColumns(this.columns(), order);
    const indexOf = (list: readonly { field: string }[]) =>
      list.findIndex((c) => c.field === field);
    if (before.every((column, i) => column === after[i])) return;
    this.state.update((state) => ({ ...state, columnOrder: after.map((c) => c.field) }));
    this.columnReorder.emit({
      previousIndex: indexOf(before),
      currentIndex: indexOf(after),
      columns: after,
    });
    const label = after[indexOf(after)].header ?? field;
    this.announcer.announce(
      this.config.labels.columnMoved
        .replace('{0}', label)
        .replace('{1}', String(indexOf(after) + 1))
        .replace('{2}', String(after.length)),
    );
  }
}
