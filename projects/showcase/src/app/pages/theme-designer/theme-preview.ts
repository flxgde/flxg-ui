import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FxMessage } from '@flxg/ui/message';
import { FxSelect } from '@flxg/ui/select';
import { FxTable, FxTableColumn } from '@flxg/ui/table';
import { FxTag } from '@flxg/ui/tag';
import { ThemeSample } from '../theming/theme-sample';
import { ThemeMode } from './theme-css';

/** Sample components in a light or dark scope; follows the overrides because it uses the real tokens. */
@Component({
  selector: 'sc-theme-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ThemeSample, FxMessage, FxSelect, FxTable, FxTag],
  host: {
    '[class]': 'mode()',
    class:
      'flex flex-col gap-3 rounded-fx-lg border border-fx-border bg-fx-bg-muted p-4 text-fx-fg',
  },
  template: `
    <strong class="capitalize">{{ mode() }}</strong>
    <sc-theme-sample>Sample</sc-theme-sample>
    <fx-select [options]="['Apple', 'Banana', 'Cherry']" placeholder="Select a fruit" />
    <div class="flex flex-wrap gap-2">
      @for (s of severities; track s) {
        <fx-tag [severity]="s">{{ s }}</fx-tag>
      }
    </div>
    <fx-message severity="info">An info message.</fx-message>
    <fx-message severity="danger">A danger message.</fx-message>
    <fx-table [value]="rows" [columns]="columns" label="Sample table" />
  `,
})
export class ScThemePreview {
  readonly mode = input.required<ThemeMode>();
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly rows = [
    { name: 'Ada', role: 'Admin' },
    { name: 'Alan', role: 'Editor' },
    { name: 'Grace', role: 'Editor' },
  ];
  protected readonly columns: FxTableColumn<(typeof this.rows)[number]>[] = [
    { field: 'name', header: 'Name' },
    { field: 'role', header: 'Role' },
  ];
}
