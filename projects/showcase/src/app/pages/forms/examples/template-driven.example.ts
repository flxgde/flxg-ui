import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxDatePicker } from '@flxgde/ui/datepicker';
import { FxInput } from '@flxgde/ui/input';
import { FxMultiSelect } from '@flxgde/ui/multiselect';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';
import { FxSelect } from '@flxgde/ui/select';
import { FxSlider } from '@flxgde/ui/slider';
import { FxToggle } from '@flxgde/ui/toggle';

/** Template-driven forms with ngModel. */
@Component({
  selector: 'sc-forms-template-driven-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormsModule,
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
        #f="ngForm"
        class="flex w-full max-w-sm flex-col gap-4"
        (ngSubmit)="f.form.markAllAsTouched()"
      >
        <label class="flex flex-col gap-1.5 text-sm">
          Name *
          <input fxInput fluid name="name" required [(ngModel)]="model.name" />
        </label>
        <fx-radio-group name="plan" aria-label="Plan" [(ngModel)]="model.plan">
          <fx-radio value="free">Free</fx-radio>
          <fx-radio value="pro">Pro</fx-radio>
        </fx-radio-group>
        <fx-select
          [options]="tiers"
          optionLabel="label"
          optionValue="id"
          placeholder="Tier *"
          aria-label="Tier"
          name="tier"
          required
          [(ngModel)]="model.tier"
        />
        <fx-multiselect
          [options]="interestOptions"
          placeholder="Interests"
          aria-label="Interests"
          name="interests"
          [(ngModel)]="model.interests"
        />
        <fx-datepicker
          fluid
          placeholder="Birthday"
          aria-label="Birthday"
          name="birthday"
          [(ngModel)]="model.birthday"
        />
        <fx-slider name="volume" [(ngModel)]="model.volume" aria-label="Volume" />
        <fx-toggle name="newsletter" [(ngModel)]="model.newsletter">Newsletter</fx-toggle>
        <fx-checkbox name="terms" [(ngModel)]="model.terms">Accept terms</fx-checkbox>
        <div class="flex gap-2">
          <button fxButton type="submit">Submit</button>
          <button fxButton type="button" variant="outlined" severity="secondary" (click)="reset(f)">
            Reset
          </button>
        </div>
      </form>
      <pre class="m-0 min-w-56 flex-1 self-start rounded-fx bg-fx-bg-muted p-3 text-xs">
status: {{ f.status ?? '' }}
{{ f.value | json }}</pre>
    </div>
  `,
})
export class FormsTemplateDrivenExample {
  protected readonly tiers = [
    { id: 'free', label: 'Free' },
    { id: 'pro', label: 'Pro' },
    { id: 'team', label: 'Team' },
  ];
  protected readonly interestOptions = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  private readonly initial = {
    name: '',
    plan: 'free',
    tier: null as string | null,
    interests: [] as string[],
    newsletter: false,
    volume: 50,
    birthday: null as Date | null,
    terms: false,
  };
  protected readonly model = { ...this.initial };

  /** `resetForm()` without a value would set every control to null (the slider to 0), so pass the initial values. */
  protected reset(form: NgForm): void {
    Object.assign(this.model, this.initial);
    form.resetForm({ ...this.initial });
  }
}
