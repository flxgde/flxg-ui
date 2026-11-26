import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Expand / collapse button of an `expansion` column: a chevron with `aria-expanded` and `aria-controls`. */
@Component({
  selector: 'fx-table-expand-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `
    <button
      type="button"
      class="inline-flex size-7 cursor-pointer items-center justify-center rounded-(--fx-radius-sm) border-0 bg-transparent text-inherit transition-colors hover:bg-fx-bg-muted fx-focus-ring"
      [attr.aria-label]="label()"
      [attr.aria-expanded]="expanded()"
      [attr.aria-controls]="expanded() ? controls() : null"
      (click)="toggled.emit()"
    >
      <svg
        class="size-4 transition-transform duration-fx ease-fx"
        [class.rotate-90]="expanded()"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 3.5 10.5 8 6 12.5"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  `,
})
export class FxTableExpandToggle {
  readonly expanded = input(false);
  /** Id of the expanded detail row (only set on the button while expanded). */
  readonly controls = input<string>();
  readonly label = input<string>();
  readonly toggled = output();
}
