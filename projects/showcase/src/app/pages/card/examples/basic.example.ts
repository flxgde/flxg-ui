import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxCard, FxCardFooter, FxCardHeader } from '@flxg/ui/card';
import { FxTag } from '@flxg/ui/tag';

@Component({
  selector: 'sc-card-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCard, FxCardHeader, FxCardFooter, FxButton, FxTag],
  template: `
    <fx-card header="Profile" subheader="Personal details" class="w-80">
      <p class="m-0 text-sm">Card content. Anything goes.</p>
      <div fxCardFooter>
        <button fxButton size="sm">Save</button>
        <button fxButton size="sm" variant="text" severity="secondary">Cancel</button>
      </div>
    </fx-card>

    <fx-card class="w-80">
      <div fxCardHeader class="flex items-center justify-between">
        <strong>Custom header</strong>
        <fx-tag severity="success">new</fx-tag>
      </div>
      <p class="m-0 text-sm">Header fully customized.</p>
    </fx-card>

    <fx-card class="w-80" style="--fx-card-bg: var(--fx-bg-muted); --fx-card-padding: 2rem">
      <p class="m-0 text-sm">Overridden via CSS variables.</p>
    </fx-card>
  `,
})
export class CardBasicExample {}
