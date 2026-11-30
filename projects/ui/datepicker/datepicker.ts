import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  computed,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { injectId, isEmptyValue, provideFxValueAccessor } from '@flxgde/ui';
import { FX_OVERLAY_PANEL, FxDropdown, FxDropdownCloseReason } from '@flxgde/ui/private';
import { FxButton } from '@flxgde/ui/button';
import { FxCalendar } from './calendar';
import { FxDateRange } from './date-range';
import { formatValue, parseValue, todayValue } from './date-text';
import { FxDatePickerInputs } from './datepicker-inputs';
import * as styles from './datepicker.styles';

/**
 * Date input with a calendar popup. The text is editable: a valid date is taken over on blur / Enter, invalid text
 * leaves the value `null` and marks the field invalid. The popup opens with the calendar button or ArrowDown, not
 * while typing. `value` is a `Date` (single) or an `FxDateRange` (range, `end` is `null` while picking).
 *
 * ```html
 * <fx-datepicker [(value)]="date" showClear />
 * <fx-datepicker selectionMode="range" dateFormat="dd.mm.yy" [(ngModel)]="range" />
 * ```
 *
 * CSS variables: `--fx-input-radius`, `--fx-calendar-width`, `--fx-overlay-radius`.
 */
@Component({
  selector: 'fx-datepicker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxCalendar],
  providers: [provideFxValueAccessor(() => FxDatePicker)],
  host: { '[class]': 'hostClasses()' },
  templateUrl: './datepicker.html',
})
export class FxDatePicker extends FxDatePickerInputs {
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly calendarButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('calendarButton');
  private readonly calendar = viewChild(FxCalendar);
  private readonly dropdown = new FxDropdown(this.injector, (reason) => this.afterClose(reason));
  protected readonly iconButtonClass: string = styles.DATEPICKER_ICON_BUTTON;
  protected readonly buttonBarClass: string = styles.DATEPICKER_BUTTON_BAR;
  protected readonly panelClass = `${FX_OVERLAY_PANEL} ${styles.DATEPICKER_PANEL}`;
  protected readonly dialogId = injectId('datepicker-dialog');
  protected readonly errorId = injectId('datepicker-error');
  protected readonly isOpen = this.dropdown.isOpen;
  private echoPending = false;

  /** The popup counts as focus, so a float label stays up while the user picks a day. */
  override readonly focused = computed(() => this.focusedState() || this.isOpen());
  /** Typed text counts as filled. */
  override readonly filled = computed(() => this.text() !== '' || !isEmptyValue(this.value()));

  constructor() {
    super();
    effect(() => {
      const value = this.value();
      const text = formatValue(value, this.tokens());
      // Typed text that is not a date leaves the value `null` and must stay visible.
      untracked(() => (value === null && this.parseError() ? undefined : this.resetText(text)));
    });
    effect(() => {
      if (this.isDisabled()) untracked(() => this.dropdown.close());
    });
  }

  protected readonly clearVisible = computed(
    () => this.showClear() && (this.text() !== '' || !!this.value()) && !this.isDisabled(),
  );

  protected override coerceValue(value: unknown): Date | FxDateRange | null {
    return (value as Date | FxDateRange | null | undefined) ?? null;
  }

  override writeValue(value: unknown): void {
    super.writeValue(value);
    if (this.echoPending && this.value() === null) return; // Signal Forms echoes our own `null` back
    this.resetText(formatValue(this.value(), this.tokens())); // also when the value stays `null`
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Enter') {
      this.commitText();
    }
  }

  protected handleBlur(): void {
    this.commitText();
    if (!this.isOpen()) this.markTouched();
  }

  protected toggle(): void {
    if (this.isOpen()) this.dropdown.close();
    else this.open();
  }

  protected open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    this.commitText();
    this.dropdown.open(this.host, this.panel(), this.vcr, { matchWidth: false });
    afterNextRender(() => this.calendar()?.focus(), { injector: this.injector });
  }

  /** The calendar changed the value (day, range part or time). */
  protected pick(value: Date | FxDateRange | null): void {
    this.updateValue(value);
  }

  protected selected(): void {
    if (!this.timeEnabled()) this.dropdown.close();
  }

  protected today(): void {
    const closes = this.selectionMode() === 'single' && !this.timeEnabled();
    this.updateValue(todayValue(this.selectionMode(), this.timeEnabled()));
    if (closes) this.dropdown.close();
  }

  protected clear(): void {
    this.updateValue(null);
    this.resetText('');
    if (this.isOpen()) this.dropdown.close();
    else this.input().nativeElement.focus();
  }

  /** Takes the typed text over as value (valid), or flags it (invalid). */
  private commitText(): void {
    const raw = this.text().trim();
    if (raw === '') {
      this.parseError.set(false); // clearing the text also clears the invalid state
      if (this.value() !== null) this.updateValue(null);
      return;
    }
    if (raw === formatValue(this.value(), this.tokens())) return;
    const limits = { min: this.minDate(), max: this.maxDate() };
    const parsed = parseValue(raw, this.tokens(), this.selectionMode(), limits);
    if (parsed) {
      this.updateValue(parsed);
      this.resetText(formatValue(parsed, this.tokens()));
    } else {
      this.parseError.set(true); // before the value changes, see the effect above
      if (this.value() !== null) {
        // Signal Forms writes the new `null` back (async, with the next render); that must not reset the text.
        this.echoPending = true;
        afterNextRender(() => (this.echoPending = false), { injector: this.injector });
      }
      this.updateValue(null); // also when it was null already: typing counts as a change (dirty)
    }
  }

  private resetText(text: string): void {
    this.text.set(text);
    this.parseError.set(false);
  }

  private afterClose(reason: FxDropdownCloseReason): void {
    // Like Select, closing marks the control as touched.
    this.markTouched();
    if (reason === 'tab') {
      // The native Tab continues from the focused element: the button, so the next stop is the control after us.
      this.calendarButton().nativeElement.focus();
    } else if (reason !== 'outside') {
      this.input().nativeElement.focus();
    }
  }
}
