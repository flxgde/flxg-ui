import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChild,
  input,
  model,
} from '@angular/core';
import {
  FxFormControl,
  FxOptionAccessor,
  FxSize,
  injectFxConfig,
  provideFxValueAccessor,
  FxOptionItem,
} from '@flxgde/ui';
import {
  isSelected,
  selectedLookup,
  toggleValue,
  buildEntries,
  flattenEntries,
} from '@flxgde/ui/private';
import { FxOptionTemplate } from '@flxgde/ui/listbox';

const BUTTON =
  'inline-flex cursor-pointer items-center justify-center gap-2 [text-transform:var(--fx-text-transform,inherit)] [letter-spacing:var(--fx-text-tracking,inherit)] border border-(--fx-control-border) bg-(--fx-control-bg) px-4 ' +
  'text-fx-fg transition-colors duration-fx-fast ease-fx outline-none first:rounded-s-[var(--fx-input-radius,var(--fx-radius))] ' +
  'last:rounded-e-[var(--fx-input-radius,var(--fx-radius))] not-first:-ms-px hover:bg-fx-bg-muted ' +
  'focus-visible:z-10 focus-visible:shadow-[0_0_0_1px_var(--fx-bg),0_0_0_calc(var(--fx-ring-width)+1px)_var(--fx-ring-color)] ' +
  '[background-image:var(--fx-raised-bg-image)] [box-shadow:var(--fx-raised-shadow)] ' +
  'aria-pressed:[background-image:var(--fx-pressed-bg-image)] aria-pressed:not-focus-visible:[box-shadow:var(--fx-pressed-shadow)] ' +
  'aria-pressed:z-10 aria-pressed:border-fx-primary aria-pressed:bg-fx-primary aria-pressed:text-fx-primary-contrast ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

const SIZES: Record<FxSize, string> = {
  sm: 'h-(--fx-control-height-sm) text-sm',
  md: 'h-(--fx-control-height) text-sm',
  lg: 'h-(--fx-control-height-lg) text-base',
};

/**
 * A row of joined toggle buttons for choosing one (or several) options. Same option handling as
 * `fx-select`. Tab moves between the buttons, Enter / Space toggle.
 *
 * ```html
 * <fx-select-button [options]="['Day', 'Week', 'Month']" [(value)]="range" aria-label="Range" />
 * ```
 *
 * CSS variables: `--fx-input-radius`.
 */
@Component({
  selector: 'fx-select-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  providers: [provideFxValueAccessor(() => FxSelectButton)],
  host: {
    role: 'group',
    '[class]': 'fluid() ? "isolate flex w-full [&>*]:flex-1" : "isolate inline-flex"',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-invalid]': 'errorState() || null',
  },
  template: `
    @for (item of items(); track $index) {
      <button
        type="button"
        [class]="buttonClasses()"
        [attr.aria-pressed]="item.selected"
        [disabled]="isDisabled() || item.disabled"
        (click)="choose(item)"
        (blur)="markTouched()"
      >
        @if (template(); as tpl) {
          <ng-container
            *ngTemplateOutlet="
              tpl.template;
              context: { $implicit: item.option, selected: item.selected }
            "
          />
        } @else {
          {{ item.label }}
        }
      </button>
    }
  `,
})
export class FxSelectButton extends FxFormControl<unknown> {
  private readonly config = injectFxConfig();
  protected readonly template = contentChild(FxOptionTemplate);

  /** Single: the option value or `null`. Multiple: an array. */
  readonly value = model<unknown>(null);
  readonly options = input<readonly unknown[]>([]);
  readonly optionLabel = input<FxOptionAccessor<never, string>>();
  readonly optionValue = input<FxOptionAccessor<never, unknown>>();
  readonly optionDisabled = input<FxOptionAccessor<never, boolean>>();
  readonly dataKey = input<string>();
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Clicking the selected button (single) or the last selected one (multiple) clears the value. */
  readonly allowEmpty = input(true, { transform: booleanAttribute });
  readonly size = input<FxSize>();
  readonly fluid = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly items = computed(() =>
    flattenEntries(
      buildEntries(this.options(), {
        optionLabel: this.optionLabel() as FxOptionAccessor<unknown, string> | undefined,
        optionValue: this.optionValue() as FxOptionAccessor<unknown, unknown> | undefined,
        optionDisabled: this.optionDisabled() as FxOptionAccessor<unknown, boolean> | undefined,
        isSelected: this.multiple()
          ? selectedLookup(
              Array.isArray(this.value()) ? (this.value() as unknown[]) : [],
              this.dataKey(),
            )
          : (v) => isSelected(this.value(), v, false, this.dataKey()),
      }),
    ),
  );
  protected readonly buttonClasses = computed(
    () => `${BUTTON} ${SIZES[this.size() ?? this.config.size]}`,
  );

  protected choose(item: FxOptionItem): void {
    if (this.multiple()) {
      const next = toggleValue(this.value() as unknown[] | null, item.value, this.dataKey());
      if (next.length || this.allowEmpty()) this.updateValue(next);
    } else if (!item.selected) {
      this.updateValue(item.value);
    } else if (this.allowEmpty()) {
      this.updateValue(null);
    }
  }

  protected override coerceValue(value: unknown): unknown {
    return this.multiple() ? (value ?? []) : (value ?? null);
  }
}
