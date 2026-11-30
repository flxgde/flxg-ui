import {
  ApplicationRef,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { injectFxConfig } from '@flxg/ui';
import { getPath } from '@flxg/ui/private';
import { injectTable } from './table-api';
import { FxEditCell } from './table-edit-cell';
import { FxTableEditEvent } from './table-edit-event';
import { assignField } from './table-field';
import { TABLE_EDITABLE_CELL, TABLE_EDITING_CELL } from './table.styles';

const EDITOR_FOCUS = 'input, textarea, select, button, [role="combobox"], [tabindex]';

/**
 * Makes a `td` of a custom row (`fxTableRow`) editable (PrimeNG: `pEditableColumn`). Click, Enter or F2 switch the
 * `fx-cell-editor` inside to its input template and focus the input; Enter commits, Escape cancels, Tab commits
 * and moves to the next editable cell (Shift+Tab: previous), a click outside commits. The editor binds to the row
 * itself (`[(ngModel)]="row.name"`); with `fxEditableCellField` Escape restores the value from before the edit.
 * The cell is focusable and announces `labels.editCell`; `td` clicks do not select the row.
 *
 * ```html
 * <td [fxEditableCell]="user" fxEditableCellField="name">
 *   <fx-cell-editor>
 *     <ng-template fxCellInput><input fxInput [(ngModel)]="user.name" /></ng-template>
 *     <ng-template fxCellOutput>{{ user.name }}</ng-template>
 *   </fx-cell-editor>
 * </td>
 * ```
 */
@Directive({
  selector: 'td[fxEditableCell]',
  exportAs: 'fxEditableCell',
  host: {
    '[class]': 'styles()',
    '[attr.tabindex]': 'enabled() ? (editing() ? -1 : 0) : null',
    '[attr.data-fx-editable]': 'enabled() ? "" : null',
    '[attr.aria-description]': 'enabled() && !editing() ? labels.editCell : null',
    '(click)': 'open($event)',
    '(keydown)': 'onKey($event)',
  },
})
export class FxEditableCell implements FxEditCell {
  private readonly table = injectTable();
  private readonly cell = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly app = inject(ApplicationRef);
  protected readonly labels = injectFxConfig().labels;
  private original: unknown;

  /** The row of this cell. */
  readonly row = input.required<unknown>({ alias: 'fxEditableCell' });
  /** Dotted field of the row the editor changes; needed to restore the value on Escape. */
  readonly field = input<string>(undefined, { alias: 'fxEditableCellField' });
  /** Turns editing off for this cell. */
  readonly disabled = input(false, {
    alias: 'fxEditableCellDisabled',
    transform: booleanAttribute,
  });

  protected readonly enabled = computed(() => !this.disabled());
  /** True while the input template is shown. */
  readonly editing = computed(() => this.table.isEditing(this));
  protected readonly styles = computed(() =>
    this.editing() ? TABLE_EDITING_CELL : this.enabled() ? TABLE_EDITABLE_CELL : '',
  );

  private stopListening: (() => void) | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.finish(true, undefined, false));
  }

  /** Document listeners while this cell is open (not an effect, so closed cells carry nothing). */
  private listen(): void {
    const outside = (event: Event) => {
      const target = event.target as Element | null;
      if (!this.cell.contains(target) && !target?.closest?.('.cdk-overlay-container')) {
        this.finish(true, event, false);
      }
    };
    // Escape runs on the document: popups of the editor (select) handle and `preventDefault()` it first.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (!this.cell.contains(event.target as Node)) return;
      event.preventDefault();
      this.finish(false, event);
    };
    this.document.addEventListener('click', outside);
    this.document.addEventListener('keydown', escape);
    this.stopListening = () => {
      this.document.removeEventListener('click', outside);
      this.document.removeEventListener('keydown', escape);
    };
  }

  /** Switches to the editor (click, Enter, F2); a no-op while disabled or already editing. */
  protected open(event: Event): void {
    if (!this.enabled() || this.editing()) return;
    const field = this.field();
    this.original = field ? getPath(this.row(), field) : undefined;
    this.table.beginEdit(this, this.eventOf(event));
    this.listen();
    // Render the editor now, so the input has focus before the next key press.
    this.app.tick();
    this.focusEditor();
  }

  finish(completed: boolean, event?: Event, restoreFocus = true): void {
    if (!this.editing()) return;
    this.stopListening?.();
    this.stopListening = null;
    const hadFocus = restoreFocus && this.cell.contains(this.document.activeElement);
    const field = this.field();
    if (!completed && field) assignField(this.row(), field, this.original);
    this.table.endEdit(this, completed, this.eventOf(event));
    if (hadFocus) afterNextRender(() => this.cell.focus(), { injector: this.injector });
  }

  protected onKey(event: KeyboardEvent): void {
    if (!this.enabled()) return;
    const target = event.target as Element;
    if (!this.editing()) {
      if (target === this.cell && (event.key === 'Enter' || event.key === 'F2')) {
        event.preventDefault();
        this.open(event);
      }
    } else if (event.key === 'Tab') {
      this.moveTo(event.shiftKey ? -1 : 1, event);
    } else if (event.key === 'Enter' && !event.defaultPrevented && !event.shiftKey) {
      // Enter belongs to buttons, links and text areas inside the editor.
      if (target.closest('textarea, button, a[href]')) return;
      event.preventDefault();
      this.finish(true, event);
    }
  }

  /**
   * Commits and opens the neighbouring editable cell of the rendered page. At the edge the key is left alone, so
   * the browser moves the focus on.
   */
  private moveTo(step: 1 | -1, event: Event): void {
    const cells = Array.from(
      this.cell.closest('table')?.querySelectorAll<HTMLElement>('[data-fx-editable]') ?? [],
    );
    const next = cells[cells.indexOf(this.cell) + step];
    if (next) event.preventDefault();
    this.finish(true, event, false);
    next?.click();
  }

  private focusEditor(): void {
    const target = this.cell.querySelector<HTMLElement>(EDITOR_FOCUS);
    target?.focus();
  }

  private eventOf(event?: Event): FxTableEditEvent {
    return {
      row: this.row(),
      field: this.field(),
      index: this.table.rowIndex(this.row()),
      originalEvent: event,
    };
  }
}
