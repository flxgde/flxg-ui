import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { FxButton } from '@flxg/ui/button';
import {
  FxFloatLabel,
  FxIconField,
  FxIftaLabel,
  FxInputGroup,
  FxInputGroupAddon,
  FxInputIcon,
} from '@flxg/ui/field';
import { FxInput } from '@flxg/ui/input';
import { SC_DOC } from '../../shared';
import { FIELD_API, FIELD_CODE } from './field-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    FormsModule,
    FormField,
    FxInput,
    FxButton,
    FxIconField,
    FxInputIcon,
    FxInputGroup,
    FxInputGroupAddon,
    FxFloatLabel,
    FxIftaLabel,
  ],
  templateUrl: './field-page.html',
})
export default class FieldPage {
  protected readonly variants = ['over', 'in', 'on'] as const;
  protected readonly names = signal({ over: '', in: '', on: 'Ada' });
  protected readonly city = signal('');

  protected readonly model = signal({ email: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.email);
  });

  protected readonly code = FIELD_CODE;
  protected readonly api = FIELD_API;

  protected setName(variant: 'over' | 'in' | 'on', value: string): void {
    this.names.update((n) => ({ ...n, [variant]: value }));
  }
}
