import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxDatePicker } from '@flxgde/ui/datepicker';
import { FxInput } from '@flxgde/ui/input';
import { FxMultiSelect } from '@flxgde/ui/multiselect';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';
import { FxSelect } from '@flxgde/ui/select';
import { FxSlider } from '@flxgde/ui/slider';
import { FxToggle } from '@flxgde/ui/toggle';

/** Reactive forms with validators, reset and disable. */
@Component({
  selector: 'sc-forms-reactive-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    FxButton,
    FxCheckbox,
    FxDatePicker,
    FxInput,
    FxRadio,
    FxRadioGroup,
    FxSlider,
    FxToggle,
    FxSelect,
    FxMultiSelect,
  ],
  template: `
    <div class="flex w-full flex-wrap gap-6">
      <form
        class="flex w-full max-w-sm flex-col gap-4"
        [formGroup]="form"
        (ngSubmit)="form.markAllAsTouched()"
      >
        <label class="flex flex-col gap-1.5 text-sm">
          Name *
          <input fxInput fluid formControlName="name" />
        </label>
        <fx-radio-group formControlName="plan" aria-label="Plan">
          <fx-radio value="free">Free</fx-radio>
          <fx-radio value="pro">Pro</fx-radio>
        </fx-radio-group>
        <fx-select
          [options]="tiers"
          optionLabel="label"
          optionValue="id"
          placeholder="Tier *"
          aria-label="Tier"
          formControlName="tier"
        />
        <fx-multiselect
          [options]="interestOptions"
          placeholder="Interests"
          aria-label="Interests"
          formControlName="interests"
        />
        <fx-datepicker
          fluid
          placeholder="Birthday"
          aria-label="Birthday"
          formControlName="birthday"
        />
        <fx-slider formControlName="volume" aria-label="Volume" />
        <fx-toggle formControlName="newsletter">Newsletter</fx-toggle>
        <fx-checkbox
          formControlName="terms"
          [invalid]="form.controls.terms.invalid"
          [touched]="form.controls.terms.touched"
        >
          Accept terms *
        </fx-checkbox>
        <div class="flex flex-wrap gap-2">
          <button fxButton type="submit">Submit</button>
          <button
            fxButton
            type="button"
            variant="outlined"
            severity="secondary"
            (click)="form.reset()"
          >
            Reset
          </button>
          <button
            fxButton
            type="button"
            variant="text"
            severity="secondary"
            (click)="toggleDisabled()"
          >
            {{ form.disabled ? 'Enable' : 'Disable' }}
          </button>
        </div>
      </form>
      <pre class="m-0 min-w-56 flex-1 self-start rounded-fx bg-fx-bg-muted p-3 text-xs">
status: {{ status() }}
{{ value() | json }}</pre>
    </div>
  `,
})
export class FormsReactiveExample {
  protected readonly tiers = [
    { id: 'free', label: 'Free' },
    { id: 'pro', label: 'Pro' },
    { id: 'team', label: 'Team' },
  ];
  protected readonly interestOptions = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    plan: ['free'],
    tier: [null as string | null, Validators.required],
    interests: [[] as string[]],
    birthday: [null as Date | null],
    newsletter: [false],
    volume: [50],
    terms: [false, Validators.requiredTrue],
  });
  protected readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  protected toggleDisabled(): void {
    if (this.form.disabled) this.form.enable();
    else this.form.disable();
  }
}
