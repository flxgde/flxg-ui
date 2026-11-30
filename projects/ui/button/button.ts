import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FxSeverity, FxSize, injectFxConfig } from '@flxgde/ui';
import { FX_SEVERITY_VARS } from '@flxgde/ui/private';
import { FxSpinner } from '@flxgde/ui/spinner';
import { FxButtonVariant } from './button-variant';
import {
  BUTTON_BASE,
  BUTTON_VARIANTS,
  BUTTON_SIZES,
  BUTTON_ICON_ONLY_SIZES,
} from './button.styles';

/**
 * Styles a native `<button>` or `<a>`. All native attributes and events keep working.
 *
 * ```html
 * <button fxButton (click)="save()">Save</button>
 * <button fxButton severity="danger" variant="outlined" [loading]="busy()">Delete</button>
 * <a fxButton variant="text" routerLink="/home">Home</a>
 * <button fxButton iconOnly aria-label="Edit"><i class="pi pi-pencil"></i></button>
 * ```
 *
 * CSS variables: `--fx-button-radius`.
 */
@Component({
  // Attribute component on native elements (like Angular Material), hence camelCase.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[fxButton], a[fxButton]',
  exportAs: 'fxButton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSpinner],
  host: {
    '[class]': 'classes()',
    '[attr.disabled]': 'isButton && isDisabled() ? "" : null',
    '[attr.aria-disabled]': '!isButton && isDisabled() ? "true" : null',
    '[attr.tabindex]': '!isButton && isDisabled() ? "-1" : null',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <fx-spinner
        class="transition-[opacity,width,margin] duration-fx ease-fx-out starting:opacity-0"
        animate.leave="opacity-0 w-0! -me-2! overflow-hidden"
      />
    }
    <ng-content />
  `,
})
export class FxButton {
  private readonly config = injectFxConfig();
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';

  readonly severity = input<FxSeverity>('primary');
  readonly variant = input<FxButtonVariant>('solid');
  readonly size = input<FxSize>();
  /** Shows a spinner and disables the button. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Square button for a single icon – remember to set `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /** Full width. */
  readonly fluid = input(false, { transform: booleanAttribute });

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());

  protected readonly classes = computed(() => {
    const size = this.size() ?? this.config.size;
    return [
      BUTTON_BASE,
      FX_SEVERITY_VARS[this.severity()],
      BUTTON_VARIANTS[this.variant()],
      BUTTON_SIZES[size],
      this.iconOnly() ? BUTTON_ICON_ONLY_SIZES[size] : '',
      this.fluid() ? 'w-full' : '',
    ].join(' ');
  });
}
