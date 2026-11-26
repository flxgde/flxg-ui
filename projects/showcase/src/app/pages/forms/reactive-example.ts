import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxDatePicker } from '@flxg/ui/datepicker';
import { FxInput } from '@flxg/ui/input';
import { FxRadio, FxRadioGroup } from '@flxg/ui/radio';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { FxSelect } from '@flxg/ui/select';
import { FxToggle } from '@flxg/ui/toggle';
import { FORM_INTERESTS, FORM_TIERS } from './form-options';
import { ScFormOutput } from './form-output';

/** Reactive forms with validators, reset and disable. */
@Component({
  selector: 'sc-reactive-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    FxButton,
    FxCheckbox,
    FxDatePicker,
    FxInput,
    FxRadio,
    FxRadioGroup,
    FxToggle,
    FxSelect,
    FxMultiSelect,
    ScFormOutput,
  ],
  host: { class: 'flex w-full flex-wrap gap-6' },
  templateUrl: './reactive-example.html',
})
export class ScReactiveExample {
  protected readonly tiers = FORM_TIERS;
  protected readonly interestOptions = FORM_INTERESTS;
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    plan: ['free'],
    tier: [null as string | null, Validators.required],
    interests: [[] as string[]],
    birthday: [null as Date | null],
    newsletter: [false],
    terms: [false, Validators.requiredTrue],
  });
  protected readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  protected toggleDisabled(): void {
    if (this.form.disabled) this.form.enable();
    else this.form.disable();
  }
}
