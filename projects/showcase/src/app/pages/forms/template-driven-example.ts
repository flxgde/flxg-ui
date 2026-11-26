import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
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

/** Template-driven forms with ngModel. */
@Component({
  selector: 'sc-template-driven-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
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
  templateUrl: './template-driven-example.html',
})
export class ScTemplateDrivenExample {
  protected readonly tiers = FORM_TIERS;
  protected readonly interestOptions = FORM_INTERESTS;
  protected readonly model = {
    name: '',
    plan: 'free',
    tier: null as string | null,
    interests: [] as string[],
    newsletter: false,
    birthday: null as Date | null,
    terms: false,
  };
}
