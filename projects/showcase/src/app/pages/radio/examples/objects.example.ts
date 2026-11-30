import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';

interface Plan {
  id: number;
  name: string;
}

@Component({
  selector: 'sc-radio-objects-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxRadioGroup, FxRadio],
  template: `
    <fx-radio-group orientation="vertical" [(value)]="plan" [compareWith]="byId" aria-label="Plan">
      @for (p of plans; track p.id) {
        <fx-radio [value]="p">{{ p.name }}</fx-radio>
      }
    </fx-radio-group>
    <span class="text-sm text-fx-fg-muted">value: {{ plan()?.name }}</span>
  `,
})
export class RadioObjectsExample {
  protected readonly plans: Plan[] = [
    { id: 1, name: 'Free' },
    { id: 2, name: 'Pro' },
    { id: 3, name: 'Enterprise' },
  ];
  // Copy to demonstrate compareWith (different object reference).
  protected readonly plan = signal<Plan | null>({ id: 2, name: 'Pro' });
  protected readonly byId = (a: Plan | null, b: Plan | null) => a?.id === b?.id;
}
