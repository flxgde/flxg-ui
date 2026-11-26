import { ScCode } from '../../shared';

export const FORMS_CODE = {
  signals: {
    ts: `name = signal('');
plan = signal<string | null>('free');
tier = signal<string | null>(null);
interests = signal<string[]>([]);
birthday = signal<Date | FxDateRange | null>(null);
newsletter = signal(false);
terms = signal(false);`,
    html: `<input fxInput [value]="name()" (input)="name.set($any($event.target).value)" />
<fx-radio-group [(value)]="plan">…</fx-radio-group>
<fx-select [options]="tiers" optionLabel="label" optionValue="id" [(value)]="tier" />
<fx-multiselect [options]="interestOptions" [(value)]="interests" />
<fx-datepicker [(value)]="birthday" />
<fx-toggle [(value)]="newsletter">Newsletter</fx-toggle>
<fx-checkbox [(value)]="terms">Accept terms</fx-checkbox>`,
  },
  templateDriven: {
    html: `<form #f="ngForm">
  <input fxInput name="name" required [(ngModel)]="model.name" />
  <fx-radio-group name="plan" [(ngModel)]="model.plan">…</fx-radio-group>
  <fx-select name="tier" required [options]="tiers" optionLabel="label" optionValue="id" [(ngModel)]="model.tier" />
  <fx-multiselect name="interests" [options]="interestOptions" [(ngModel)]="model.interests" />
  <fx-datepicker name="birthday" [(ngModel)]="model.birthday" />
  <fx-toggle name="newsletter" [(ngModel)]="model.newsletter">Newsletter</fx-toggle>
  <fx-checkbox name="terms" [(ngModel)]="model.terms">Accept terms</fx-checkbox>
</form>`,
  },
  reactive: {
    ts: `form = inject(FormBuilder).nonNullable.group({
  name: ['', Validators.required],
  plan: ['free'],
  tier: [null as string | null, Validators.required],
  interests: [[] as string[]],
  birthday: [null as Date | null],
  newsletter: [false],
  terms: [false, Validators.requiredTrue],
});`,
    html: `<form [formGroup]="form">
  <input fxInput formControlName="name" />
  <fx-radio-group formControlName="plan">…</fx-radio-group>
  <fx-select formControlName="tier" [options]="tiers" optionLabel="label" optionValue="id" />
  <fx-multiselect formControlName="interests" [options]="interestOptions" />
  <fx-datepicker formControlName="birthday" />
  <fx-toggle formControlName="newsletter">Newsletter</fx-toggle>
  <fx-checkbox formControlName="terms">Accept terms</fx-checkbox>
</form>`,
  },
  signalForms: {
    ts: `import { Component, signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxDatePicker } from '@flxg/ui/datepicker';
import { FxInput } from '@flxg/ui/input';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { FxRadio, FxRadioGroup } from '@flxg/ui/radio';
import { FxSelect } from '@flxg/ui/select';
import { FxToggle } from '@flxg/ui/toggle';

interface SignupData {
  name: string;
  plan: 'free' | 'pro';
  tier: string | null;
  interests: string[];
  birthday: Date | null;
  newsletter: boolean;
  terms: boolean;
}

@Component({
  selector: 'app-signup',
  imports: [
    FormField,
    FxInput,
    FxRadioGroup,
    FxRadio,
    FxSelect,
    FxMultiSelect,
    FxDatePicker,
    FxToggle,
    FxCheckbox,
    FxButton,
  ],
  templateUrl: './signup.html',
})
export class Signup {
  readonly signupModel = signal<SignupData>({
    name: '',
    plan: 'free',
    tier: null,
    interests: [],
    birthday: null,
    newsletter: false,
    terms: false,
  });

  readonly tiers = [{ id: 'free', label: 'Free' }, { id: 'pro', label: 'Pro' }];
  readonly interestOptions = ['Angular', 'Signals', 'CDK'];

  readonly signupForm = form(this.signupModel, (schemaPath) => {
    required(schemaPath.name, { message: 'Name is required' });
    required(schemaPath.tier, { message: 'Please choose a tier' });
    required(schemaPath.terms, { message: 'Please accept the terms' });
  });

  onSubmit(event: Event) {
    event.preventDefault();
    // marks all fields as touched and runs the action only when the form is valid
    void submit(this.signupForm, async () => this.save(this.signupModel()));
  }
}`,
    html: `<form (submit)="onSubmit($event)">
  <input fxInput [formField]="signupForm.name" />
  @if (signupForm.name().touched() && signupForm.name().invalid()) {
    @for (error of signupForm.name().errors(); track error) {
      <small>{{ error.message }}</small>
    }
  }
  <fx-radio-group [formField]="signupForm.plan">
    <fx-radio value="free">Free</fx-radio>
    <fx-radio value="pro">Pro</fx-radio>
  </fx-radio-group>
  <fx-select
    [options]="tiers"
    optionLabel="label"
    optionValue="id"
    [formField]="signupForm.tier"
  />
  @if (signupForm.tier().touched() && signupForm.tier().invalid()) {
    @for (error of signupForm.tier().errors(); track error) {
      <small>{{ error.message }}</small>
    }
  }
  <fx-multiselect [options]="interestOptions" [formField]="signupForm.interests" />
  <fx-datepicker [formField]="signupForm.birthday" />
  <fx-toggle [formField]="signupForm.newsletter">Newsletter</fx-toggle>
  <fx-checkbox [formField]="signupForm.terms">Accept terms</fx-checkbox>
  @if (signupForm.terms().touched() && signupForm.terms().invalid()) {
    @for (error of signupForm.terms().errors(); track error) {
      <small>{{ error.message }}</small>
    }
  }
  <button fxButton type="submit">Submit</button>
</form>`,
  },
} satisfies Record<string, ScCode>;
