import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FxStepContent } from './step-content';
import { FX_STEPPER, FX_STEP_PANEL, FxStepContentContext, FxStepValue } from './stepper.tokens';

/**
 * Content of the step with the same `value`. Inactive panels are `hidden` (their content stays alive).
 * Put the body in `<ng-template fxStepContent>` to create it only after the step was active once and to get
 * `activateCallback`.
 */
@Component({
  selector: 'fx-step-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  providers: [{ provide: FX_STEP_PANEL, useExisting: FxStepPanel }],
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'stepper.panelId(value())',
    '[attr.aria-labelledby]': 'stepper.stepId(value())',
    '[hidden]': '!active()',
    '[class]':
      'active() ? "block py-4 outline-none focus-visible:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)]" : "hidden"',
  },
  template: `
    <ng-content />
    @if (content(); as content) {
      @if (activated()) {
        <ng-container *ngTemplateOutlet="content.template; context: context()" />
      }
    }
  `,
})
export class FxStepPanel {
  protected readonly stepper = inject(FX_STEPPER);
  private readonly contents = contentChildren(FxStepContent, { descendants: true });
  protected readonly content = computed(() => this.contents().find((c) => c.owner === this));

  /** Value of the step this panel belongs to. */
  readonly value = input.required<FxStepValue>();

  protected readonly active = computed(() => this.stepper.value() === this.value());
  protected readonly activated = signal(false);
  protected readonly context = computed<FxStepContentContext>(() => ({
    activateCallback: (value) => this.stepper.select(value),
    value: this.value(),
    active: this.active(),
  }));

  constructor() {
    effect(() => {
      if (this.active()) this.activated.set(true);
    });
  }
}
