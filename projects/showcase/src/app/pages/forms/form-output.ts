import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Showcase-only: prints the current form value and status next to an example. */
@Component({
  selector: 'sc-form-output',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe],
  host: { class: 'block min-w-56 flex-1 self-start' },
  template: `<pre class="m-0 rounded-fx bg-fx-bg-muted p-3 text-xs">
status: {{ status() }}
{{ value() | json }}</pre>`,
})
export class ScFormOutput {
  readonly value = input.required<unknown>();
  readonly status = input.required<string>();
}
