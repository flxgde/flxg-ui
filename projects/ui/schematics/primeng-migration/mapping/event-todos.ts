import type { TodoPattern } from './types';

/** The `$event` of `(onChange)` / `(onSelect)` became the value itself; see `outputs.ts`. */
export const eventTodos: TodoPattern[] = [
  {
    id: 'change-event-value',
    text: '`(valueChange)` emits the new value itself, not `{ originalEvent, value }` (`itemValue` of p-multiselect is gone): replace `$event.value` by `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction.',
  },
  {
    id: 'change-event-checked',
    text: '`(valueChange)` emits the new boolean value itself, not `{ originalEvent, checked }`: where the handler read `$event.checked`, use `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction.',
  },
  {
    id: 'change-event-slider',
    text: '`(valueChange)` emits the value itself, not `{ event, value }`: where the handler read `$event.value`, use `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction.',
  },
  {
    id: 'select-event-date',
    text: '`(valueChange)` emits the whole value (`Date`, an `FxDateRange` with `selectionMode="range"` or `null`) and also fires when the value is cleared or typed: check the use of `$event`. `(valueChange)` also fires on programmatic writes (`writeValue`, the `ngModel` init, `reset()`, `setValue()`), the PrimeNG `onChange` only on user interaction.',
  },
];
