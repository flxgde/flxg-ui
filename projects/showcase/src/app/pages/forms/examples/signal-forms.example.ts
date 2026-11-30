import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FieldTree, FormField, form, required, submit } from '@angular/forms/signals';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxDatePicker } from '@flxgde/ui/datepicker';
import { FxInput } from '@flxgde/ui/input';
import { FxMultiSelect } from '@flxgde/ui/multiselect';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';
import { FxSelect } from '@flxgde/ui/select';
import { FxSlider } from '@flxgde/ui/slider';
import { FxToggle } from '@flxgde/ui/toggle';

interface SignupData {
  name: string;
  plan: 'free' | 'pro';
  tier: string | null;
  interests: string[];
  birthday: Date | null;
  newsletter: boolean;
  volume: number;
  terms: boolean;
}

/** Signal Forms via [formField], following angular.dev/essentials/signal-forms. */
@Component({
  selector: 'sc-forms-signal-forms-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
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
      <form class="flex w-full max-w-sm flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <label class="flex flex-col gap-1.5 text-sm">
          Name *
          <input fxInput fluid [formField]="signupForm.name" />
          @for (message of errors(signupForm.name); track message) {
            <small class="text-xs text-fx-danger-text">{{ message }}</small>
          }
        </label>
        <fx-radio-group aria-label="Plan" [formField]="signupForm.plan">
          <fx-radio value="free">Free</fx-radio>
          <fx-radio value="pro">Pro</fx-radio>
        </fx-radio-group>
        <fx-select
          [options]="tiers"
          optionLabel="label"
          optionValue="id"
          placeholder="Tier *"
          aria-label="Tier"
          [formField]="signupForm.tier"
        />
        @for (message of errors(signupForm.tier); track message) {
          <small class="text-xs text-fx-danger-text">{{ message }}</small>
        }
        <fx-multiselect
          [options]="interestOptions"
          placeholder="Interests"
          aria-label="Interests"
          [formField]="signupForm.interests"
        />
        <fx-datepicker
          fluid
          placeholder="Birthday"
          aria-label="Birthday"
          [formField]="signupForm.birthday"
        />
        <fx-slider [formField]="signupForm.volume" aria-label="Volume" />
        <fx-toggle [formField]="signupForm.newsletter">Newsletter</fx-toggle>
        <div class="flex flex-col gap-1.5">
          <fx-checkbox [formField]="signupForm.terms">Accept terms *</fx-checkbox>
          @for (message of errors(signupForm.terms); track message) {
            <small class="text-xs text-fx-danger-text">{{ message }}</small>
          }
        </div>
        <div><button fxButton type="submit">Submit</button></div>
      </form>
      <div class="flex min-w-56 flex-1 flex-col gap-2 self-start">
        <pre class="m-0 rounded-fx bg-fx-bg-muted p-3 text-xs">
status: {{ status() }}
{{ signupModel() | json }}</pre>
        @if (submitted()) {
          <p class="m-0 text-sm text-fx-success-text">Submitted ✓</p>
        }
      </div>
    </div>
  `,
})
export class FormsSignalFormsExample {
  protected readonly tiers = [
    { id: 'free', label: 'Free' },
    { id: 'pro', label: 'Pro' },
    { id: 'team', label: 'Team' },
  ];
  protected readonly interestOptions = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  protected readonly signupModel = signal<SignupData>({
    name: '',
    plan: 'free',
    tier: null,
    interests: [],
    birthday: null,
    newsletter: false,
    volume: 50,
    terms: false,
  });

  protected readonly signupForm = form(this.signupModel, (schemaPath) => {
    required(schemaPath.name, { message: 'Name is required' });
    required(schemaPath.tier, { message: 'Please choose a tier' });
    required(schemaPath.terms, { message: 'Please accept the terms' });
  });

  protected readonly submitted = signal<SignupData | null>(null);
  protected readonly status = computed(() => (this.signupForm().valid() ? 'VALID' : 'INVALID'));

  /** Error messages of a field, shown once it is touched. */
  protected errors(field: FieldTree<unknown>): string[] {
    const state = field();
    return state.touched() && state.invalid() ? state.errors().map((e) => e.message ?? '') : [];
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    // Marks all fields as touched and runs the action only when the form is valid.
    void submit(this.signupForm, async () => {
      this.submitted.set(this.signupModel());
    });
  }
}
