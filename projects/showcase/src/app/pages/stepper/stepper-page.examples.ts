import { ApiRow, ScCode } from '../../shared';

export const STEPPER_CODE = {
  basic: {
    html: `<fx-stepper [(value)]="step">
  <fx-step-list>
    <fx-step [value]="1">Header I</fx-step>
    <fx-step [value]="2">Header II</fx-step>
  </fx-step-list>
  <fx-step-panels>
    <fx-step-panel [value]="1">
      <ng-template fxStepContent let-activateCallback="activateCallback">
        <p>Content I</p>
        <button fxButton (click)="activateCallback(2)">Next</button>
      </ng-template>
    </fx-step-panel>
    <fx-step-panel [value]="2">
      <ng-template fxStepContent let-activateCallback="activateCallback">
        <p>Content II</p>
        <button fxButton variant="outlined" (click)="activateCallback(1)">Back</button>
      </ng-template>
    </fx-step-panel>
  </fx-step-panels>
</fx-stepper>`,
    ts: `imports: [FxStepper, FxStepList, FxStep, FxStepPanels, FxStepPanel, FxStepContent],

step = signal<number | undefined>(1);`,
  },
  linear: {
    html: `<fx-stepper [(value)]="step" linear>
  …
</fx-stepper>`,
  },
  wizard: {
    html: `<fx-step-panel [value]="1">
  <ng-template fxStepContent let-activateCallback="activateCallback">
    <input fxInput [value]="name()" (input)="name.set($event.target.value)" />
    <button fxButton (click)="activateCallback(2)">Next</button>
  </ng-template>
</fx-step-panel>`,
    ts: `name = signal('');`,
  },
  many: {
    html: `<fx-step-list>
  @for (n of steps; track n) {
    <fx-step [value]="n">Step {{ n }}</fx-step>
  }
</fx-step-list>`,
  },
} satisfies Record<string, ScCode>;

export const STEPPER_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'string | number | undefined',
    description:
      'Value of the active step, two-way. Required: without a matching value no panel is shown.',
  },
  {
    name: 'linear',
    type: 'boolean',
    default: 'false',
    description:
      'Steps after the active one cannot be activated by click or keyboard; only activateCallback or [(value)] move forward.',
  },
  {
    name: 'fx-step [value]',
    type: 'string | number',
    description: 'Required. Links the step to the panel with the same value.',
  },
  {
    name: 'fx-step [disabled]',
    type: 'boolean',
    default: 'false',
    description: 'Cannot be activated and is skipped by the arrow keys.',
  },
  {
    name: 'fx-step-panel [value]',
    type: 'string | number',
    description: 'Required. The panel is hidden (not destroyed) while its step is not active.',
  },
  {
    name: '<ng-template fxStepContent>',
    type: 'Slot',
    description:
      'Inside a panel: created when the panel is first active and kept afterwards. Context: activateCallback(value), value, active.',
  },
  {
    name: '--fx-step-size',
    type: 'CSS',
    default: '2rem',
    description: 'Diameter of the number badge.',
  },
];
