import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxBadge } from '@flxgde/ui/badge';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-button-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxBadge],
  template: `
    <button fxButton size="sm">Small</button>
    <button fxButton>Normal</button>
    <button fxButton size="lg">Large</button>
    <button fxButton iconOnly aria-label="Add">＋</button>
    <button fxButton iconOnly variant="outlined" severity="secondary" aria-label="Settings">
      ⚙
    </button>
    <button fxButton variant="outlined" severity="secondary">
      Messages <fx-badge value="3" severity="danger" />
    </button>
    <button fxButton fluid variant="outlined">Full width</button>
  `,
})
export class ButtonSizesExample {}
