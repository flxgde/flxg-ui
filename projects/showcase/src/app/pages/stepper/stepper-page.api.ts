import { ApiRow } from '../../shared';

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
