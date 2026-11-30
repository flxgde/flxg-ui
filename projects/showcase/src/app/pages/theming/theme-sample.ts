import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxInput } from '@flxgde/ui/input';
import { FxTag } from '@flxgde/ui/tag';
import { FxToggle } from '@flxgde/ui/toggle';

/** Showcase-only: a small set of components to demonstrate scoped token overrides. */
@Component({
  selector: 'sc-theme-sample',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxCheckbox, FxInput, FxTag, FxToggle],
  host: {
    class:
      'flex flex-col gap-3 rounded-fx-lg border border-fx-surface-border bg-fx-bg p-4 text-fx-fg',
  },
  template: `
    <div class="flex items-center gap-2">
      <strong class="flex-1"><ng-content /></strong><fx-tag>Tag</fx-tag>
    </div>
    <input fxInput fluid placeholder="Input" />
    <div class="flex gap-4">
      <fx-checkbox [value]="true">Check</fx-checkbox><fx-toggle [value]="true">Toggle</fx-toggle>
    </div>
    <div class="flex gap-2">
      <button fxButton>Primary</button><button fxButton variant="outlined">Outlined</button>
    </div>
  `,
})
export class ThemeSample {}
