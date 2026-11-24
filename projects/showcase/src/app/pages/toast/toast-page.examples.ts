import { ApiRow, ScCode } from '../../shared';

export const TOAST_CODE = {
  basic: {
    ts: `private readonly toast = inject(FxToast);

save() {
  this.toast.success('Saved', 'Your changes were applied.');
  this.toast.error('Error', 'Saving failed.');
}`,
  },
  options: {
    ts: `this.toast.info('Sticky', undefined, { life: 0 });
this.toast.show({ summary: 'Short', severity: 'success', life: 1500, closable: false });
this.toast.clear();`,
  },
  config: {
    ts: `provideFxUi({
  toast: { position: 'bottom-right', life: 6000 },
});`,
  },
} satisfies Record<string, ScCode>;

export const TOAST_API: ApiRow[] = [
  {
    name: 'success / info / warn / error',
    type: '(summary, detail?, options?) => id',
    description: 'Shows a toast with the given severity.',
  },
  {
    name: 'show',
    type: '(FxToastOptions) => id',
    description: 'Full control: summary, detail, severity, life, closable.',
  },
  { name: 'dismiss / clear', type: '(id) / ()', description: 'Removes one or all toasts.' },
  { name: 'messages', type: 'Signal<FxToastMessage[]>', description: 'Currently visible toasts.' },
  {
    name: 'config.toast.position',
    type: "'top-right' | 'bottom-center' | …",
    default: "'top-right'",
    description: 'Position of the stack.',
  },
  {
    name: 'config.toast.life',
    type: 'number (ms)',
    default: '4000',
    description: 'Default display time, 0 = until closed.',
  },
  {
    name: '--fx-toast-width / -radius',
    type: 'CSS',
    default: '22rem / var(--fx-radius-lg)',
    description: 'Width and radius.',
  },
];
