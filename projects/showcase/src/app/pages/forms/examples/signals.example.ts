import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';
import { FxInput } from '@flxgde/ui/input';
import { FxMultiSelect } from '@flxgde/ui/multiselect';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';
import { FxSelect } from '@flxgde/ui/select';
import { FxSlider, FxSliderValue } from '@flxgde/ui/slider';
import { FxToggle } from '@flxgde/ui/toggle';

/** Plain signals with two-way binding – no forms module at all. */
@Component({
  selector: 'sc-forms-signals-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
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
      <div class="flex w-full max-w-sm flex-col gap-4">
        <label class="flex flex-col gap-1.5 text-sm">
          Name *
          <input fxInput fluid [value]="name()" (input)="name.set($any($event.target).value)" />
        </label>
        <fx-radio-group [(value)]="plan" aria-label="Plan">
          <fx-radio value="free">Free</fx-radio>
          <fx-radio value="pro">Pro</fx-radio>
        </fx-radio-group>
        <fx-select
          [options]="tiers"
          optionLabel="label"
          optionValue="id"
          placeholder="Tier *"
          aria-label="Tier"
          [(value)]="tier"
        />
        <fx-multiselect
          [options]="interestOptions"
          placeholder="Interests"
          aria-label="Interests"
          [(value)]="interests"
        />
        <fx-datepicker fluid placeholder="Birthday" aria-label="Birthday" [(value)]="birthday" />
        <fx-slider [(value)]="volume" aria-label="Volume" />
        <fx-toggle [(value)]="newsletter">Newsletter</fx-toggle>
        <fx-checkbox [(value)]="terms">Accept terms *</fx-checkbox>
        <div><button fxButton [disabled]="!valid()">Submit</button></div>
      </div>
      <pre class="m-0 min-w-56 flex-1 self-start rounded-fx bg-fx-bg-muted p-3 text-xs">
status: {{ valid() ? 'VALID' : 'INVALID' }}
{{ value() | json }}</pre>
    </div>
  `,
})
export class FormsSignalsExample {
  protected readonly tiers = [
    { id: 'free', label: 'Free' },
    { id: 'pro', label: 'Pro' },
    { id: 'team', label: 'Team' },
  ];
  protected readonly interestOptions = ['Angular', 'Signals', 'CDK', 'Tailwind'];

  protected readonly name = signal('');
  protected readonly plan = signal<string | null>('free');
  protected readonly tier = signal<string | null>(null);
  protected readonly interests = signal<string[]>([]);
  protected readonly newsletter = signal(false);
  protected readonly volume = signal<FxSliderValue>(50);
  protected readonly birthday = signal<Date | FxDateRange | null>(null);
  protected readonly terms = signal(false);

  protected readonly valid = computed(
    () => this.name().trim() !== '' && this.tier() !== null && this.terms(),
  );
  protected readonly value = computed(() => ({
    name: this.name(),
    plan: this.plan(),
    tier: this.tier(),
    interests: this.interests(),
    birthday: this.birthday(),
    newsletter: this.newsletter(),
    volume: this.volume(),
    terms: this.terms(),
  }));
}
