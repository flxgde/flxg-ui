import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxDatePicker } from '@flxg/ui/datepicker';
import { FxInput } from '@flxg/ui/input';
import { FxRadio, FxRadioGroup } from '@flxg/ui/radio';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { FxSelect } from '@flxg/ui/select';
import { FxToggle } from '@flxg/ui/toggle';
import { ScFieldErrors } from './field-errors';
import { FORM_INTERESTS, FORM_TIERS } from './form-options';
import { ScFormOutput } from './form-output';

interface SignupData {
  name: string;
  plan: 'free' | 'pro';
  tier: string | null;
  interests: string[];
  birthday: Date | null;
  newsletter: boolean;
  terms: boolean;
}

/** Signal Forms via [formField], following angular.dev/essentials/signal-forms. */
@Component({
  selector: 'sc-signal-forms-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    FxButton,
    FxCheckbox,
    FxDatePicker,
    FxInput,
    FxRadio,
    FxRadioGroup,
    FxToggle,
    FxSelect,
    FxMultiSelect,
    ScFieldErrors,
    ScFormOutput,
  ],
  host: { class: 'flex w-full flex-wrap gap-6' },
  templateUrl: './signal-forms-example.html',
})
export class ScSignalFormsExample {
  protected readonly tiers = FORM_TIERS;
  protected readonly interestOptions = FORM_INTERESTS;
  protected readonly signupModel = signal<SignupData>({
    name: '',
    plan: 'free',
    tier: null,
    interests: [],
    birthday: null,
    newsletter: false,
    terms: false,
  });

  protected readonly signupForm = form(this.signupModel, (schemaPath) => {
    required(schemaPath.name, { message: 'Name is required' });
    required(schemaPath.tier, { message: 'Please choose a tier' });
    required(schemaPath.terms, { message: 'Please accept the terms' });
  });

  protected readonly submitted = signal<SignupData | null>(null);
  protected readonly status = computed(() => (this.signupForm().valid() ? 'VALID' : 'INVALID'));

  protected onSubmit(event: Event): void {
    event.preventDefault();
    // Marks all fields as touched and runs the action only when the form is valid.
    void submit(this.signupForm, async () => {
      this.submitted.set(this.signupModel());
    });
  }
}
