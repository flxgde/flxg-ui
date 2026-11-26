import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxDatePicker, FxDateRange } from '@flxg/ui/datepicker';
import { FxInput } from '@flxg/ui/input';
import { FxRadio, FxRadioGroup } from '@flxg/ui/radio';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { FxSelect } from '@flxg/ui/select';
import { FxToggle } from '@flxg/ui/toggle';
import { FORM_INTERESTS, FORM_TIERS } from './form-options';
import { ScFormOutput } from './form-output';

/** Plain signals with two-way binding – no forms module at all. */
@Component({
  selector: 'sc-signals-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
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
  templateUrl: './signals-example.html',
})
export class ScSignalsExample {
  protected readonly name = signal('');
  protected readonly plan = signal<string | null>('free');
  protected readonly tier = signal<string | null>(null);
  protected readonly interests = signal<string[]>([]);
  protected readonly tiers = FORM_TIERS;
  protected readonly interestOptions = FORM_INTERESTS;
  protected readonly newsletter = signal(false);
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
    terms: this.terms(),
  }));
}
