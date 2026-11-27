import {
  Directive,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { createDragRef } from '@angular/cdk/drag-drop';
import { Directionality } from '@angular/cdk/bidi';
import { injectFxConfig } from '@flxg/ui';
import { injectTable } from './table-api';
import { TABLE_REORDERABLE_CELL } from './table.styles';

/**
 * Makes a header cell draggable for `reorderableColumns` (PrimeNG: `pReorderableColumn`). Drag the cell, or press
 * Alt + Arrow left / right on it (or a control inside it) to move the column; the move is announced to screen
 * readers. The cell must show the column `field`; put it on every data column of the header (config mode does
 * that itself). Inert while the table is not `reorderableColumns` or for selection / expansion columns.
 *
 * ```html
 * <ng-template fxTableHeader let-columns>
 *   <tr>
 *     @for (column of columns; track column.field) {
 *       <th [fxReorderableColumn]="column.field">{{ column.header }}</th>
 *     }
 *   </tr>
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'th[fxReorderableColumn]',
  host: {
    '[class]': 'styles()',
    '[attr.aria-description]': 'enabled() ? labels.reorderColumn : null',
    '(keydown)': 'onKey($event)',
  },
})
export class FxReorderableColumn {
  private readonly table = injectTable();
  private readonly cell = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly dir = inject(Directionality);
  private readonly injector = inject(Injector);
  protected readonly labels = injectFxConfig().labels;

  /** The `field` of the column; also the data of the drag item. */
  readonly field = input.required<string>({ alias: 'fxReorderableColumn' });
  /** Keeps this column in place. */
  readonly disabled = input(false, {
    alias: 'fxReorderableColumnDisabled',
    transform: booleanAttribute,
  });

  protected readonly enabled = computed(
    () => !this.disabled() && this.table.isReorderable(this.field()),
  );
  protected readonly styles = computed(() => (this.enabled() ? TABLE_REORDERABLE_CELL : ''));

  constructor() {
    const drag = createDragRef<string>(this.injector, this.cell).withDirection(this.dir.value);
    let unregister: (() => void) | undefined;
    // The cell is attached to its header row only after the directive was created.
    afterNextRender(() => {
      unregister = this.table.registerColumnDrag(drag, this.cell);
      if (this.table.takeColumnFocus(this.field())) this.focusCell();
    });
    inject(DestroyRef).onDestroy(() => {
      unregister?.();
      drag.dispose();
    });
    effect(() => {
      drag.data = this.field();
      drag.disabled = !this.enabled();
    });
    let tabbable = false;
    afterRenderEffect(() => {
      // One tab stop: the cell only if there is no control inside and no other directive made it focusable.
      const want =
        this.enabled() &&
        !this.cell.querySelector('button, a[href], input, select, textarea, [tabindex]');
      if (want && !this.cell.hasAttribute('tabindex')) {
        this.cell.tabIndex = 0;
        tabbable = true;
      } else if (!want && tabbable) {
        this.cell.removeAttribute('tabindex');
        tabbable = false;
      }
    });
  }

  private focusCell(): void {
    const inner = this.cell.querySelector<HTMLElement>('button, a[href], [tabindex]');
    (inner ?? this.cell).focus();
  }

  protected onKey(event: KeyboardEvent): void {
    const arrow = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (!arrow || !event.altKey || !this.enabled()) return;
    if ((event.target as HTMLElement).closest('input, textarea, select')) return;
    event.preventDefault();
    this.table.moveColumn(this.field(), this.dir.value === 'rtl' ? -arrow : arrow);
    // Moving the cell in the DOM drops the focus; hand it back once the new order is rendered.
    const target = event.target as HTMLElement;
    afterNextRender(() => target.isConnected && target.focus(), { injector: this.injector });
  }
}
