import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxIconField, FxInputIcon } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-icon-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxIconField, FxInputIcon, FxInput],
  template: `
    <fx-icon-field>
      <fx-input-icon>
        <svg
          class="size-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" stroke-linecap="round" />
        </svg>
      </fx-input-icon>
      <input fxInput placeholder="Search" />
    </fx-icon-field>
    <fx-icon-field>
      <input fxInput placeholder="Amount" />
      <fx-input-icon position="end">€</fx-input-icon>
    </fx-icon-field>
    <fx-icon-field>
      <fx-input-icon>@</fx-input-icon>
      <input fxInput placeholder="Both sides" />
      <fx-input-icon position="end">✓</fx-input-icon>
    </fx-icon-field>
  `,
})
export class FieldIconExample {}
