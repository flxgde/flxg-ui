import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxInput } from '@flxg/ui/input';
import { SC_DOC } from '../../shared';
import { INPUT_CODE, INPUT_API } from './input-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxInput, ReactiveFormsModule],
  templateUrl: './input-page.html',
})
export default class InputPage {
  protected readonly name = signal('');
  protected readonly required = new FormControl('', Validators.required);

  protected readonly code = INPUT_CODE;

  protected readonly api = INPUT_API;
}
