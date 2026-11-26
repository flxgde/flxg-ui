import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { BUTTON_API } from './button-page.api';
import { ButtonLoadingExample } from './examples/loading.example';
import { ButtonOverrideExample } from './examples/override.example';
import { ButtonSeveritiesExample } from './examples/severities.example';
import { ButtonSizesExample } from './examples/sizes.example';
import { ButtonVariantsExample } from './examples/variants.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    ButtonSeveritiesExample,
    ButtonVariantsExample,
    ButtonSizesExample,
    ButtonLoadingExample,
    ButtonOverrideExample,
  ],
  templateUrl: './button-page.html',
})
export default class ButtonPage {
  protected readonly api = BUTTON_API;
}
