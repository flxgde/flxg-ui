import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import {
  FX_OVERLAY_PANEL,
  FxFormControl,
  FxSize,
  FxTreeNode,
  injectFxConfig,
  injectId,
  provideFxValueAccessor,
} from '@flxg/ui';
import { FxChip } from '@flxg/ui/chip';
import {
  FxDropdown,
  FxDropdownCloseReason,
  SELECT_CHEVRON,
  SELECT_TRIGGER,
  SELECT_TRIGGER_SIZES,
} from '@flxg/ui/listbox';
import { FxSpinner } from '@flxg/ui/spinner';
import {
  FxTree,
  FxTreeNodeEvent,
  FxTreeNodeTemplate,
  FxTreeSelection,
  FxTreeSelectionMode,
  displayedNodes,
  toggleSelection,
} from '@flxg/ui/tree';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

/**
 * Dropdown that selects from a tree (`p-treeselect`): the value is the node (`single`) or the array of nodes
 * (`multiple` / `checkbox`), like `fx-tree`'s `selection`. The popup holds an `fx-tree`; focus moves into it on open,
 * `single` closes on select, Escape / Tab / outside click close. `fxTreeNode` templates are passed to the tree.
 * Give the control an `aria-label`; the tree inside the popup is named by the same `aria-label`, else by `placeholder`.
 * In `checkbox` mode the trigger shows only the top-most checked nodes (a checked parent stands for its subtree);
 * the value still holds every checked node. Keyless nodes are matched by identity: a re-fetched tree needs a `key` on its nodes to keep the selection.
 * The trigger is a `div` (it can contain chip buttons), so `<label for>` does not work: use `aria-labelledby`.
 *
 * ```html
 * <fx-tree-select [options]="files" selectionMode="checkbox" display="chip" aria-label="Files" [(ngModel)]="picked" />
 * ```
 *
 * CSS variables: `--fx-input-radius`, `--fx-option-list-max-height`, `--fx-overlay-radius`, `--fx-tree-indent`.
 */
@Component({
  selector: 'fx-tree-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTree, FxTreeNodeTemplate, FxChip, FxSpinner, NgTemplateOutlet],
  providers: [provideFxValueAccessor(() => FxTreeSelect)],
  // aria-labelledby is an input that moves to the trigger: not on the host too.
  host: { '[class]': 'hostClasses()', '[attr.aria-labelledby]': 'null' },
  templateUrl: './tree-select.html',
})
export class FxTreeSelect extends FxFormControl<FxTreeSelection> {
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  protected readonly config = injectFxConfig();
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly tree = viewChild(FxTree);
  protected readonly templates = contentChildren(FxTreeNodeTemplate);
  private readonly dropdown = new FxDropdown(this.injector, (reason) => this.afterClose(reason));

  protected readonly isOpen = this.dropdown.isOpen;
  protected readonly panelClass = FX_OVERLAY_PANEL;
  protected readonly chevron = SELECT_CHEVRON;
  protected readonly treeId = injectId('tree-select-tree');
  /** The popup counts as focus, so a float label stays up while the user picks a node. */
  override readonly focused = computed(() => this.focusedState() || this.dropdown.isOpen());

  /** The node (`single`) or the array of nodes (`multiple` / `checkbox`); nodes are compared by `key`, keyless ones by identity. */
  readonly value = model<FxTreeSelection>(null);
  /** Root nodes (`FxTreeNode`, same shape as PrimeNG's `TreeNode`). */
  readonly options = input<FxTreeNode[] | null | undefined>([]);
  /** `single` closes the popup on select; `multiple` and `checkbox` keep it open. */
  readonly selectionMode = input<FxTreeSelectionMode>('single');
  /** `chip` shows removable chips instead of comma separated text (`multiple` / `checkbox`). */
  readonly display = input<'comma' | 'chip'>('comma');
  /** Expansion state by node key, see `fx-tree`. */
  readonly expandedKeys = model<Record<string, boolean>>({});
  /** Text while nothing is selected; also names the tree when there is no `aria-label`. */
  readonly placeholder = input<string>();
  /** Clear button that empties the value. */
  readonly showClear = input(false, { transform: booleanAttribute });
  /** Search field above the tree (lenient); it gets the focus when the popup opens. */
  readonly filter = input(false, { transform: booleanAttribute });
  /** Placeholder of the search field. */
  readonly filterPlaceholder = input<string>();
  /** Spinner instead of the chevron, also over the tree. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Text of an empty tree, default `labels.noOptions`. */
  readonly emptyMessage = input<string>();
  /** Control size, default from `provideFxUi`. */
  readonly size = input<FxSize>();
  /** Full width. */
  readonly fluid = input(false, { transform: booleanAttribute });
  /** Id of the trigger element. */
  readonly inputId = input(injectId('tree-select'));
  /** Accessible name of the trigger and of the tree in the popup. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Id of the element that names the trigger and the tree. */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  /** Emitted when the user expands a node in the popup (lazy: load the children now). */
  readonly nodeExpand = output<FxTreeNodeEvent>();
  /** Emitted when the user collapses a node in the popup. */
  readonly nodeCollapse = output<FxTreeNodeEvent>();
  /** Emitted when a node became selected or checked. */
  readonly nodeSelect = output<FxTreeNodeEvent>();
  /** Emitted when a node was unselected, unchecked or removed with its chip; in `checkbox` mode unchecking a parent also unchecks its subtree, only the parent is in the event. */
  readonly nodeUnselect = output<FxTreeNodeEvent>();

  /** `checkbox` shows only the top-most checked nodes, a checked parent stands for its subtree. */
  protected readonly selectedNodes = computed(() =>
    displayedNodes(this.selectionMode(), this.options() ?? [], this.value()),
  );
  protected readonly commaText = computed(() =>
    this.selectedNodes()
      .map((n) => n.label)
      .join(', '),
  );
  protected readonly clearVisible = computed(
    () => this.showClear() && this.selectedNodes().length > 0 && !this.isDisabled(),
  );
  protected readonly hostClasses = computed(
    () =>
      `relative min-w-0 align-middle text-sm ${this.fluid() ? 'block w-full' : 'inline-block min-w-48'}`,
  );
  protected readonly triggerClasses = computed(
    () => `${SELECT_TRIGGER} ${SELECT_TRIGGER_SIZES[this.size() ?? this.config.size]} py-1`,
  );

  protected toggle(): void {
    if (this.isOpen()) this.dropdown.close();
    else this.open();
  }

  protected open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    this.dropdown.open(this.trigger().nativeElement, this.panel(), this.vcr);
    const focus = () => (this.filter() ? this.tree()?.focusFilter() : this.tree()?.focus());
    afterNextRender(focus, { injector: this.injector });
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (!this.isOpen() && OPEN_KEYS.includes(event.key)) {
      event.preventDefault();
      this.open();
    }
  }

  protected handleBlur(): void {
    if (!this.isOpen()) this.markTouched();
  }

  protected setSelection(selection: FxTreeSelection): void {
    this.updateValue(selection ?? this.emptyValue());
    if (this.selectionMode() === 'single') this.dropdown.close();
  }

  protected removeNode(node: FxTreeNode): void {
    if (this.isDisabled()) return;
    const mode = this.selectionMode();
    this.updateValue(toggleSelection(mode, this.options() ?? [], node, this.value(), true));
    this.nodeUnselect.emit({ node });
  }

  protected clear(): void {
    this.updateValue(this.emptyValue());
    this.trigger().nativeElement.focus();
  }

  protected override coerceValue(value: unknown): FxTreeSelection {
    return (value ?? null) as FxTreeSelection;
  }

  private emptyValue(): FxTreeSelection {
    return this.selectionMode() === 'single' ? null : [];
  }

  private afterClose(reason: FxDropdownCloseReason): void {
    this.markTouched();
    if (reason !== 'outside') this.trigger().nativeElement.focus();
  }
}
