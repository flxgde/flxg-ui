import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { injectId } from '@flxg/ui/private';
import { FxRadioGroup } from './radio-group';

/** A single option inside `fx-radio-group`. Projected content becomes the label. */
@Component({
  selector: 'fx-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex align-middle text-sm text-fx-fg',
  },
  templateUrl: './radio.html',
})
export class FxRadio<T = unknown> {
  protected readonly group = inject<FxRadioGroup<T>>(FxRadioGroup);

  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly inputId = input(injectId('radio'));

  protected readonly checked = computed(() => this.group.isSelected(this.value()));
  protected readonly isDisabled = computed(() => this.disabled() || this.group.isDisabled());
}
