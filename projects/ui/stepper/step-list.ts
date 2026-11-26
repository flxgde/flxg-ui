import { FocusKeyManager } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  computed,
  contentChildren,
  inject,
} from '@angular/core';
import { FxStep } from './step';
import { FX_STEPPER, FX_STEP_LIST, FxStepListContext, FxStepValue } from './stepper.tokens';

/**
 * Row of `fx-step`s with `role="tablist"` (like PrimeNG). Arrow keys move the focus between steps (disabled
 * and, with `linear`, blocked ones are skipped, wraps around), Home / End jump to the first / last step.
 */
@Component({
  selector: 'fx-step-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FX_STEP_LIST, useExisting: FxStepList }],
  host: {
    role: 'tablist',
    'aria-orientation': 'horizontal',
    class: 'flex items-center overflow-x-auto py-2 [scrollbar-width:thin]',
    '(keydown)': 'onKeydown($event)',
  },
  template: '<ng-content />',
})
export class FxStepList implements FxStepListContext {
  private readonly stepper = inject(FX_STEPPER);
  private readonly dir = inject(Directionality);
  private readonly items = contentChildren(FxStep, { descendants: true });
  private readonly manager = new FocusKeyManager(this.items, inject(Injector))
    .withWrap()
    .withHomeAndEnd();

  readonly count = computed(() => this.items().length);

  private readonly activeIndex = computed(() =>
    this.items().findIndex((s) => s.currentValue() === this.stepper.value()),
  );

  /** The step reachable with Tab: the active one, else the first one that can be activated. */
  readonly stop = computed(() => {
    const items = this.items();
    const active = items.find((s) => s.currentValue() === this.stepper.value() && !s.disabled);
    return (active ?? items.find((s) => !s.disabled))?.currentValue();
  });

  constructor() {
    this.stepper.registerList(this);
  }

  isStepDisabled(value: FxStepValue): boolean {
    return !!this.items()
      .find((s) => s.currentValue() === value)
      ?.isDisabled();
  }

  focusStep(value: FxStepValue): void {
    this.items()
      .find((s) => s.currentValue() === value)
      ?.focus();
  }

  indexOf(step: object): number {
    return this.items().indexOf(step as FxStep);
  }

  /** Without a matching value only the first step may be activated. */
  isBlocked(index: number): boolean {
    return this.stepper.linear() && index > Math.max(this.activeIndex(), 0);
  }

  isCompleted(index: number): boolean {
    return index < this.activeIndex();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as Node;
    const current = this.items().find((s) => s.host.nativeElement.contains(target));
    if (!current) return;
    this.manager.updateActiveItem(current);
    this.manager.withHorizontalOrientation(this.dir.value === 'rtl' ? 'rtl' : 'ltr');
    this.manager.onKeydown(event);
  }
}
