import { NgTemplateOutlet } from '@angular/common';
import { ListKeyManager } from '@angular/cdk/a11y';
import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualForOf,
  CdkVirtualScrollViewport,
} from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FX_OPTION_ITEM_SIZE } from '@flxg/ui/private';
import { keepIndexInView } from '@flxg/ui/scrolling';
import { indexOfSelectedOrFirst, trackActiveItem } from './active-index';
import { buildBlocks, buildRows } from './build-blocks';
import { flattenEntries } from './build-entries';
import {
  FxOptionEntry,
  FxOptionGroupTemplateRef,
  FxOptionItem,
  FxOptionRow,
  FxOptionTemplateRef,
} from './listbox.types';
import { FxOption } from './option';

/**
 * The list behind Listbox, Select and MultiSelect: renders options (flat, grouped or virtual),
 * an optional filter input and handles the keyboard on the data, not on DOM elements – so it also
 * works when most rows are not rendered (virtual scroll). The owner of the focus forwards its
 * keydown events to `handleKeydown()` and sets `aria-activedescendant` from `activeId()`.
 * Building block for select / multiselect, not part of the documented API.
 *
 * CSS variables: `--fx-option-list-max-height`.
 */
@Component({
  selector: 'fx-option-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    CdkVirtualScrollViewport,
    CdkFixedSizeVirtualScroll,
    CdkVirtualForOf,
    FxOption,
  ],
  host: { class: 'flex flex-col' },
  templateUrl: './option-list.html',
})
export class FxOptionList {
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly viewport = viewChild(CdkVirtualScrollViewport);
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private readonly list = viewChild<unknown, ElementRef<HTMLElement>>('list', { read: ElementRef });
  protected readonly config = injectFxConfig();
  /** Already filtered entries (see `buildEntries`). */
  readonly entries = input<readonly FxOptionEntry[]>([]);
  readonly listId = input.required<string>();
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly checkbox = input(false, { transform: booleanAttribute });
  readonly checkmark = input(false, { transform: booleanAttribute });
  /** Shows a filter input on top. */
  readonly filter = input(false, { transform: booleanAttribute });
  readonly filterPlaceholder = input<string>();
  /** The list itself takes focus (Listbox); Select / MultiSelect keep it on their trigger. */
  readonly focusable = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly optionTemplate = input<FxOptionTemplateRef>();
  readonly groupTemplate = input<FxOptionGroupTemplateRef>();
  /** No options at all. */
  readonly emptyMessage = input('');
  /** The filter matched nothing. */
  readonly noResultsMessage = input('');
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  readonly virtualScrollItemSize = input(FX_OPTION_ITEM_SIZE);
  /** Matches the active option across rebuilt options, as in the parent's selection. */
  readonly dataKey = input<string>();
  /** Filter text. */
  readonly query = model('');
  readonly optionSelect = output<FxOptionItem>();
  readonly blurred = output<void>(); // focus left the list element (`focusable`)

  private readonly activeIndex = signal(-1);

  protected readonly items = computed(() => flattenEntries(this.entries()));
  private readonly keys = new ListKeyManager<FxOptionItem>(this.items, this.injector)
    .withWrap(false)
    .withHomeAndEnd()
    .withPageUpDown()
    .withTypeAhead();
  protected readonly blocks = computed(() => buildBlocks(this.entries(), this.listId()));
  protected readonly rows = computed(() => buildRows(this.blocks()));
  protected readonly viewportHeight = computed(
    () =>
      `min(${this.rows().length * this.virtualScrollItemSize()}px, var(--fx-option-list-max-height, 15rem))`,
  );
  /** For `aria-activedescendant` of the element that owns the focus. */
  readonly activeId = computed(() =>
    this.activeIndex() < 0 ? null : this.idOf(this.activeIndex()),
  );

  constructor() {
    trackActiveItem(this.items, this.dataKey, this.keys, this.activeIndex);
    inject(DestroyRef).onDestroy(() => this.keys.destroy());
    afterRenderEffect(() => this.scrollToActive(this.activeIndex(), this.viewport()));
  }

  protected idOf(index: number): string {
    return `${this.listId()}-${index}`;
  }

  protected trackRow(_: number, row: FxOptionRow): string {
    return row.kind === 'header' ? row.id : String(row.index);
  }

  /** Arrows, Home / End, PageUp / Down, typeahead, Enter / Space (select the active option). */
  handleKeydown(event: KeyboardEvent): void {
    const typing = event.target instanceof HTMLInputElement;
    if (event.key === 'Enter' || (event.key === ' ' && !typing)) {
      const item = this.keys.activeItem;
      if (item && !item.disabled) this.optionSelect.emit(item);
      event.preventDefault();
    } else if (
      !(typing && ['Home', 'End'].includes(event.key)) &&
      !(typing && event.key.length === 1)
    ) {
      this.keys.onKeydown(event);
    }
  }

  /** Selected option, else the first enabled one. */
  activateSelectedOrFirst(): void {
    this.setActive(indexOfSelectedOrFirst(this.items()));
  }

  focusFilter(): void {
    this.filterInput()?.nativeElement.focus();
  }

  protected setQuery(value: string): void {
    this.query.set(value);
    afterNextRender(() => this.activateSelectedOrFirst(), { injector: this.injector });
  }

  protected choose(item: FxOptionItem): void {
    this.setActive(this.items().indexOf(item));
    // Options prevent mousedown (keeps focus on a trigger); a focusable list takes focus itself,
    // otherwise its keys would go to the page.
    if (this.focusable()) {
      (this.filterInput() ?? this.list())?.nativeElement.focus({ preventScroll: true });
    }
    this.optionSelect.emit(item);
  }

  private setActive(index: number): void {
    this.keys.setActiveItem(index);
    this.activeIndex.set(index);
  }

  private scrollToActive(index: number, viewport: CdkVirtualScrollViewport | undefined): void {
    if (index < 0) return;
    if (!this.virtualScroll()) {
      this.host.querySelector(`[id="${this.idOf(index)}"]`)?.scrollIntoView?.({ block: 'nearest' });
    } else if (viewport) {
      const row = this.rows().findIndex((r) => r.kind === 'option' && r.index === index);
      viewport.checkViewportSize();
      keepIndexInView(viewport, row, this.virtualScrollItemSize());
    }
  }
}
