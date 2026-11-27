import { ApiRow, ScCode } from '../../shared';

export const TOAST_CODE = {
  config: {
    ts: `provideFxUi({
  toast: { position: 'bottom-right', life: 6000 },
});`,
  },
} satisfies Record<string, ScCode>;

export const TOAST_API: ApiRow[] = [
  {
    kind: 'method',
    name: 'success / info / warn / error',
    type: '(summary, detail?, options?) => id',
    description: 'Shows a toast with the given severity.',
  },
  {
    kind: 'method',
    name: 'show',
    type: '(FxToastOptions) => id',
    description: 'Full control: summary, detail, severity, life, closable, template, data.',
  },
  {
    kind: 'input',
    name: 'options.template',
    type: 'TemplateRef<FxToastTemplateContext>',
    description:
      'Custom content instead of summary and detail, inside the usual frame. summary is still announced.',
  },
  {
    kind: 'input',
    name: 'options.data',
    type: 'unknown',
    description: 'Data for the template, read as message.data.',
  },
  {
    kind: 'property',
    name: 'FxToastTemplateContext',
    type: '{ $implicit: FxToastMessage; dismiss: () => void }',
    description:
      'Template context: let-message is the message, let-dismiss="dismiss" closes the toast.',
  },
  {
    kind: 'method',
    name: 'dismiss / clear',
    type: '(id) / ()',
    description: 'Removes one or all toasts.',
  },
  {
    kind: 'property',
    name: 'messages',
    type: 'Signal<FxToastMessage[]>',
    description: 'Currently visible toasts.',
  },
  {
    kind: 'input',
    name: 'config.toast.position',
    type: "'top-right' | 'bottom-center' | …",
    default: "'top-right'",
    description: 'Position of the stack.',
  },
  {
    kind: 'input',
    name: 'config.toast.life',
    type: 'number (ms)',
    default: '8000',
    description: 'Default display time, 0 = until closed.',
  },
  {
    kind: 'css',
    name: '--fx-toast-width / -radius',
    type: 'CSS',
    default: '22rem / var(--fx-radius-lg)',
    description: 'Width and radius.',
  },
  {
    kind: 'css',
    name: '--fx-toast-offset',
    type: 'CSS',
    default: '1rem',
    description:
      'Distance from the top / bottom edge, e.g. below a sticky header. Set it on :root (the overlay lives in body).',
  },
];
