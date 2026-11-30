import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { FxCheckState, FxFlatNode } from '@flxg/ui/private';
import { CHECKBOX_BOX, CHECKBOX_BOX_ON, CHECKBOX_GLYPH } from '@flxg/ui/checkbox';
import { FxSpinner } from '@flxg/ui/spinner';
import { FxTreeNodeContext, FxTreeSelectionMode } from './tree.types';

/**
 * One row of the flattened tree: presentation only, state and keyboard live in `fx-tree`.
 * Building block of the tree, not part of the documented API.
 */
@Component({
  selector: 'fx-tree-node',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxSpinner],
  host: {
    role: 'treeitem',
    '[class]': 'classes()',
    '[style.padding-inline-start]': 'indent()',
    '[attr.tabindex]': 'active() ? 0 : -1',
    '[attr.aria-level]': 'flat().level',
    '[attr.aria-posinset]': 'flat().posInSet',
    '[attr.aria-setsize]': 'flat().setSize',
    '[attr.aria-expanded]': 'flat().expandable ? flat().expanded : null',
    '[attr.aria-selected]': 'ariaSelected()',
    '[attr.aria-checked]': 'ariaChecked()',
    '(click)': 'choose()',
    '(focus)': 'focused.emit()',
  },
  templateUrl: './tree-node.html',
})
export class FxTreeNodeItem {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly flat = input.required<FxFlatNode>();
  readonly mode = input<FxTreeSelectionMode>();
  /** `single` / `multiple`: the node is selected. */
  readonly selected = input(false, { transform: booleanAttribute });
  /** `checkbox` mode: derived state of the node. */
  readonly checkState = input<FxCheckState>('unchecked');
  /** Roving tabindex: the one row that is in the tab order. */
  readonly active = input(false, { transform: booleanAttribute });
  readonly template = input<TemplateRef<FxTreeNodeContext>>();
  readonly toggled = output<void>();
  readonly nodeSelected = output<void>();
  readonly focused = output<void>();

  protected readonly selectable = computed(
    () => !!this.mode() && this.flat().node.selectable !== false,
  );
  protected readonly checkbox = computed(() => this.mode() === 'checkbox');
  protected readonly isOn = computed(() =>
    this.checkbox() ? this.checkState() === 'checked' : this.selected(),
  );
  protected readonly context = computed<FxTreeNodeContext>(() => ({
    $implicit: this.flat().node,
    level: this.flat().level,
    expanded: this.flat().expanded,
    selected: this.isOn(),
  }));
  protected readonly indent = computed(
    () => `calc(0.375rem + ${this.flat().level - 1} * var(--fx-tree-indent, 1.25rem))`,
  );
  protected readonly glyphClass = CHECKBOX_GLYPH;
  protected readonly boxClasses = computed(
    () =>
      `${CHECKBOX_BOX} ${this.checkState() === 'unchecked' ? '' : CHECKBOX_BOX_ON} ${this.selectable() ? '' : 'opacity-60'}`,
  );
  protected readonly chevronClasses = computed(
    () =>
      'size-4 transition-transform duration-fx-fast ease-fx ' +
      (this.flat().expanded ? 'rotate-90' : 'rtl:-scale-x-100'),
  );
  protected readonly classes = computed(
    () =>
      'flex items-center gap-1.5 rounded-fx-sm py-1 pe-2 text-sm text-fx-fg outline-none transition-colors duration-fx-fast ease-fx fx-focus-ring hover:bg-fx-bg-muted ' +
      (this.mode() === 'checkbox'
        ? ''
        : 'aria-selected:bg-fx-bg-emphasis aria-selected:font-medium ') +
      (this.selectable() ? 'cursor-pointer' : ''),
  );
  protected readonly ariaSelected = computed(() =>
    this.mode() === 'single' || this.mode() === 'multiple'
      ? this.selectable()
        ? this.selected()
        : null
      : null,
  );
  protected readonly ariaChecked = computed(() => {
    if (!this.checkbox()) return null;
    const state = this.checkState();
    return state === 'partial' ? 'mixed' : state === 'checked';
  });

  focus(): void {
    this.element.nativeElement.focus();
  }

  protected toggle(event: Event): void {
    event.stopPropagation();
    this.toggled.emit();
  }

  protected choose(): void {
    if (this.selectable()) this.nodeSelected.emit();
  }
}
