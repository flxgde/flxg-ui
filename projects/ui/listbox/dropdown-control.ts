import {
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FX_OVERLAY_PANEL, FxSize, injectId } from '@flxg/ui';
import { FxDropdown, FxDropdownCloseReason } from './dropdown';
import { SELECT_CHEVRON, SELECT_TRIGGER, SELECT_TRIGGER_SIZES } from './dropdown.styles';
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

  private readonly dropdown = new FxDropdown(this.injector, (reason) => this.afterClose(reason));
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

  protected readonly hostClasses = computed(
    () =>
      'relative min-w-0 align-middle text-sm ' +
      (this.fluid() ? 'block w-full' : 'inline-block min-w-48'),
  );
  protected readonly triggerClasses = computed(
    () =>
      `${SELECT_TRIGGER} ${SELECT_TRIGGER_SIZES[this.size() ?? this.config.size]} py-1 ${this.triggerExtra()}`,
  );

  /** Additional classes of the trigger. */
  protected triggerExtra(): string {
    return '';
  }

  protected toggle(): void {
    if (this.isOpen()) this.dropdown.close();
    else this.open();
  }

  protected open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    this.dropdown.open(this.trigger().nativeElement, this.panel(), this.vcr);
    afterNextRender(
      () => {
        this.optionList()?.activateSelectedOrFirst();
        if (this.filter()) this.optionList()?.focusFilter();
      },
      { injector: this.injector },
    );
  }

  protected closePopup(): void {
    this.dropdown.close();
  }

  protected focusTrigger(): void {
    this.trigger().nativeElement.focus();
  }

  protected handleBlur(): void {
    if (!this.isOpen()) this.markTouched();
  }

  private afterClose(reason: FxDropdownCloseReason): void {
    this.query.set('');
    this.markTouched();
    if (reason !== 'outside') this.focusTrigger();
  }
}
