import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  DOCUMENT,
  Component,
  computed,
  ElementRef,
  contentChildren,
  effect,
  inject,
  input,
  afterNextRender,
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
      'active() ? "block py-4 outline-none focus-visible:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] " + fade() : "hidden"',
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
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly contents = contentChildren(FxStepContent, { descendants: true });
  protected readonly content = computed(() => this.contents().find((c) => c.owner === this));

  /** Value of the step this panel belongs to. */
  readonly value = input.required<FxStepValue>();

  protected readonly active = computed(() => this.stepper.value() === this.value());
  /**
   * Latch: true once the panel was active, stays true (lazy content is kept). An effect, not a `linkedSignal`: the
   * template reads it only when lazy content exists, and a lazy latch would miss an activation before that.
   */
  protected readonly activated = signal(false);
  /** Fade-in on switch; only after the first render, so the initial panel does not animate on first paint. */
  private readonly ready = signal(false);
  protected readonly fade = computed(() =>
    this.ready() ? 'transition-opacity duration-fx ease-fx-out starting:opacity-0' : '',
  );
  protected readonly context = computed<FxStepContentContext>(() => ({
    activateCallback: (value) => this.activate(value),
    value: this.value(),
    active: this.active(),
  }));

  /**
   * `activateCallback`. When the focus sits inside this panel (the Next / Back button) it would be lost as
   * soon as the panel is hidden, so it moves to the new step header. Otherwise the focus is left alone.
   */
  private activate(value: FxStepValue): void {
    const hadFocus = this.host.nativeElement.contains(this.doc.activeElement);
    this.stepper.activate(value);
    if (hadFocus && this.stepper.value() === value && value !== this.value()) {
      this.stepper.focusActiveStep();
    }
  }

  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect(() => {
      if (this.active()) this.activated.set(true);
    });
  }
}
