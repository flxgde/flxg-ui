import { Directive, booleanAttribute, computed, contentChild, input, signal } from '@angular/core';
import { FxFormControl, FxOptionAccessor, injectFxConfig } from '@flxgde/ui';
import { FX_OPTION_ITEM_SIZE, fxItemSizeAttribute, buildEntries } from '@flxgde/ui/private';
import { FxOptionGroupTemplate } from './option-group-template';
import { FxOptionTemplate } from './option-template';

/**
 * Inputs and option handling shared by Listbox, Select and MultiSelect: options + accessors,
 * groups, filter, templates, virtual scroll. Subclasses say which option values are selected.
 * Base class of `FxListbox`, `FxSelect` and `FxMultiSelect` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxOptionsControl<T> extends FxFormControl<T> {
  protected readonly config = injectFxConfig();
  /** Filter text of the option list. */
  protected readonly query = signal('');
  protected readonly optionTemplate = contentChild(FxOptionTemplate);
  protected readonly groupTemplate = contentChild(FxOptionGroupTemplate);

  readonly options = input<readonly unknown[]>([]);
  readonly optionLabel = input<FxOptionAccessor<never, string>>();
  readonly optionValue = input<FxOptionAccessor<never, unknown>>();
  readonly optionDisabled = input<FxOptionAccessor<never, boolean>>();
  /** Property that identifies an option; without it values are compared deeply. */
  readonly dataKey = input<string>();
  /** `options` are groups with their own options. */
  readonly group = input(false, { transform: booleanAttribute });
  readonly optionGroupLabel = input('label');
  readonly optionGroupChildren = input('items');
  readonly filter = input(false, { transform: booleanAttribute });
  /** Comma separated option properties to filter by; default: the label. */
  readonly filterBy = input<string>();
  readonly filterPlaceholder = input<string>();
  readonly emptyMessage = input<string>();
  readonly emptyFilterMessage = input<string>();
  /** Renders only the visible rows (fixed row height). */
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  /** Row height in px for `virtualScroll`, default 36; values that are not a positive number fall back to 36. */
  readonly virtualScrollItemSize = input(FX_OPTION_ITEM_SIZE, {
    transform: fxItemSizeAttribute(FX_OPTION_ITEM_SIZE),
  });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  /** All options, unfiltered; used to find the selected ones. */
  protected readonly allEntries = computed(() => this.entriesFor(''));
  /** What the option list shows (filtered). */
  protected readonly entries = computed(() => this.entriesFor(this.query()));

  /** Test for "is this option value selected"; built once per entries computation. */
  protected abstract selectionTest(): (optionValue: unknown) => boolean;

  /** Everything not selected yet is disabled (selection limit). */
  protected disableUnselected(): boolean {
    return false;
  }

  private entriesFor(query: string) {
    return buildEntries(this.options(), {
      optionLabel: this.optionLabel() as FxOptionAccessor<unknown, string> | undefined,
      optionValue: this.optionValue() as FxOptionAccessor<unknown, unknown> | undefined,
      optionDisabled: this.optionDisabled() as FxOptionAccessor<unknown, boolean> | undefined,
      optionGroupLabel: this.optionGroupLabel(),
      optionGroupChildren: this.optionGroupChildren(),
      group: this.group(),
      filterBy: this.filterBy(),
      query,
      locale: this.config.locale,
      isSelected: this.selectionTest(),
      disableUnselected: this.disableUnselected(),
    });
  }
}
