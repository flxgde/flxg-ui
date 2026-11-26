import { FocusableOption } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import {
  STEP_BADGE_CLASSES,
  STEP_BADGE_DONE_CLASSES,
  STEP_CLASSES,
  STEP_CONNECTOR_CLASSES,
  STEP_CONNECTOR_DONE_CLASSES,
  STEP_LABEL_CLASSES,
} from './stepper.styles';
import { FX_STEPPER, FX_STEP_LIST, FxStepValue } from './stepper.tokens';

/**
 * One step header inside `fx-step-list`: number badge, label (the content) and a connector line to the next
 * step. `value` links it to the `fx-step-panel` with the same value.
 *
 * CSS variables: `--fx-step-size` (badge diameter).
 */
@Component({
  selector: 'fx-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tab',
    '[class]': 'classes',
    '[id]': 'stepper.stepId(value())',
    '[attr.aria-selected]': 'active()',
    '[attr.aria-current]': 'active() ? "step" : null',
    '[attr.aria-controls]': 'stepper.panelId(value())',
    '[attr.aria-disabled]': 'disabled || null',
    '[attr.tabindex]': 'tabStop() ? 0 : -1',
    '(click)': 'select()',
    '(keydown.enter)': 'onKey($event)',
    '(keydown.space)': 'onKey($event)',
  },
  template: `
    <span [class]="badgeClasses()" aria-hidden="true">{{ index() + 1 }}</span>
    <span [class]="labelClasses"><ng-content /></span>
    @if (!last()) {
      <span [class]="connectorClasses()" aria-hidden="true"></span>
    }
  `,
})
export class FxStep implements FocusableOption {
  protected readonly stepper = inject(FX_STEPPER);
  private readonly list = inject(FX_STEP_LIST);
  readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly classes = STEP_CLASSES;
  protected readonly labelClasses = STEP_LABEL_CLASSES;

  /** Identifies the step (and its panel). */
  readonly value = input.required<FxStepValue>();
  /** A disabled step cannot be activated by click or keyboard and is skipped by the arrow keys. */
  readonly isDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });

  /** `value()`, or `undefined` while the required input is not set yet (the list reads siblings early). */
  readonly currentValue = computed<FxStepValue | undefined>(() => {
    try {
      return this.value();
    } catch {
      return undefined;
    }
  });

  protected readonly index = computed(() => this.list.indexOf(this));
  protected readonly last = computed(() => this.index() === this.list.count() - 1);
  protected readonly active = computed(() => this.stepper.value() === this.value());
  protected readonly tabStop = computed(() => this.list.stop() === this.value());
  private readonly done = computed(() => this.list.isCompleted(this.index()));
  protected readonly badgeClasses = computed(
    () => STEP_BADGE_CLASSES + (this.done() ? ' ' + STEP_BADGE_DONE_CLASSES : ''),
  );
  protected readonly connectorClasses = computed(
    () => STEP_CONNECTOR_CLASSES + (this.done() ? ' ' + STEP_CONNECTOR_DONE_CLASSES : ''),
  );

  constructor() {
    let first = true;
    effect(() => {
      const active = this.active();
      // Not on first render: the page must never scroll on load.
      if (active && !first) untracked(() => this.reveal());
      first = false;
    });
  }

  /** Disabled, or (with `linear`) after the active step. Also read by the CDK key manager. */
  get disabled(): boolean {
    return this.isDisabled() || this.list.isBlocked(this.index());
  }

  /** Scrolls the step list (only it, never the page) so the step is fully visible. */
  private reveal(): void {
    const step = this.host.nativeElement;
    const list = step.parentElement;
    if (!list) return;
    const s = step.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    if (s.left < l.left) list.scrollLeft -= l.left - s.left;
    else if (s.right > l.right) list.scrollLeft += s.right - l.right;
  }

  focus(): void {
    this.host.nativeElement.focus();
  }

  protected select(): void {
    if (!this.disabled) this.stepper.select(this.value());
  }

  protected onKey(event: Event): void {
    event.preventDefault();
    this.select();
  }
}
