import {
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FxSize } from '@flxg/ui';
import { FX_OVERLAY_PANEL, injectId } from '@flxg/ui/private';
import { SELECT_CHEVRON, dropdownHostClasses, dropdownTriggerClasses } from './dropdown.styles';
import { FxDropdownTrigger } from './dropdown-trigger';
import { FxOptionList } from './option-list';
import { FxOptionsControl } from './options-control';

/**
 * Shared part of Select and MultiSelect: trigger element + popup with the option list, opening,
 * closing, focus handling. Subclasses provide the template (`#trigger`, `#panel`) and selection.
 * Building block, not part of the documented API.
 */
@Directive({ host: { '[attr.aria-labelledby]': 'null' } })
export abstract class FxDropdownControl<T> extends FxOptionsControl<T> {
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  protected readonly optionList = viewChild(FxOptionList);

  private readonly dropdown = new FxDropdownTrigger(this.injector, this.vcr, {
    trigger: () => this.trigger().nativeElement,
    panel: () => this.panel(),
    isDisabled: () => this.isDisabled(),
    markTouched: () => this.markTouched(),
    afterOpen: () => {
      this.optionList()?.activateSelectedOrFirst();
      if (this.filter()) this.optionList()?.focusFilter();
    },
    onClosed: () => this.query.set(''),
  });
  protected readonly isOpen = this.dropdown.isOpen;
  protected readonly panelClass = FX_OVERLAY_PANEL;
  protected readonly chevron = SELECT_CHEVRON;
  protected readonly listId = injectId('dropdown-list');

  /** The popup counts as focus, so a float label stays up while the user picks an option. */
  override readonly focused = computed(() => this.focusedState() || this.dropdown.isOpen());

  /**
   * Id of the trigger. `<label for>` names it only in Select (the trigger is a `button`); the MultiSelect trigger is a
   * `div`, name it with `aria-labelledby`.
   */
  readonly inputId = input(injectId('dropdown'));
  /** Id of the element that names the trigger (use it where `<label for>` does not work). */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly placeholder = input<string>();
  /** Spinner instead of the chevron. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly size = input<FxSize>();
  /** Full width. */
  readonly fluid = input(false, { transform: booleanAttribute });

  protected readonly hostClasses = computed(() => dropdownHostClasses(this.fluid()));
  protected readonly triggerClasses = computed(() =>
    dropdownTriggerClasses(this.size() ?? this.config.size, this.triggerExtra()),
  );

  /** Additional classes of the trigger. */
  protected triggerExtra(): string {
    return '';
  }

  protected toggle(): void {
    this.dropdown.toggle();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.isOpen()) this.optionList()?.handleKeydown(event);
    else this.dropdown.handleClosedKeydown(event);
  }

  protected closePopup(): void {
    this.dropdown.close();
  }

  protected focusTrigger(): void {
    this.dropdown.focus();
  }

  protected handleBlur(): void {
    this.dropdown.handleBlur();
  }
}
