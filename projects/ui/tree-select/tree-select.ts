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
  selectionList,
  toggleSelection,
} from '@flxg/ui/tree';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

/**
 * Dropdown that selects from a tree (`p-treeselect`): the value is the node (`single`) or the array of nodes
 * (`multiple` / `checkbox`), like `fx-tree`'s `selection`. The popup holds an `fx-tree`; focus moves into it on open,
 * `single` closes on select, Escape / Tab / outside click close. `fxTreeNode` templates are passed to the tree.
 * Give the control an `aria-label` (also used as the tree's name).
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
  host: { '[class]': 'hostClasses()' },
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

  readonly value = model<FxTreeSelection>(null);
  /** Root nodes. */
  readonly options = input<FxTreeNode[] | null | undefined>([]);
  readonly selectionMode = input<FxTreeSelectionMode>('single');
  /** `chip` shows removable chips instead of comma separated text (`multiple` / `checkbox`). */
  readonly display = input<'comma' | 'chip'>('comma');
  /** Expansion state by node key, see `fx-tree`. */
  readonly expandedKeys = model<Record<string, boolean>>({});
  readonly placeholder = input<string>();
  readonly showClear = input(false, { transform: booleanAttribute });
  readonly filter = input(false, { transform: booleanAttribute });
  readonly filterPlaceholder = input<string>();
  /** Spinner instead of the chevron, also over the tree. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>();
  readonly size = input<FxSize>();
  readonly fluid = input(false, { transform: booleanAttribute });
  /** Id of the trigger, for `<label for>`. */
  readonly inputId = input(injectId('tree-select'));
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  /** Emitted when the user expands a node in the popup (lazy: load the children now). */
  readonly nodeExpand = output<FxTreeNodeEvent>();
  readonly nodeCollapse = output<FxTreeNodeEvent>();
  readonly nodeSelect = output<FxTreeNodeEvent>();
  readonly nodeUnselect = output<FxTreeNodeEvent>();

  protected readonly selectedNodes = computed(() => selectionList(this.value()));
  protected readonly commaText = computed(() =>
    this.selectedNodes()
      .map((n) => n.label ?? '')
      .join(', '),
  );
  protected readonly clearVisible = computed(
    () => this.showClear() && this.selectedNodes().length > 0 && !this.isDisabled(),
  );
  protected readonly hostClasses = computed(
    () =>
      'relative min-w-0 align-middle text-sm ' +
      (this.fluid() ? 'block w-full' : 'inline-block min-w-48'),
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
    afterNextRender(() => this.tree()?.focus(), { injector: this.injector });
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
    const options = this.options() ?? [];
    this.updateValue(toggleSelection(this.selectionMode(), options, node, this.value(), true));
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
