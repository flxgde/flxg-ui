import type { TodoPattern } from './types';

/** TODOs of the PrimeNG services, their modules and `DynamicDialogRef` (texts for the injection sites). */
export const serviceTodos: TodoPattern[] = [
  {
    id: 'toast-service',
    text: 'Replace `MessageService` by `inject(FxToast)` in a field or constructor: `private readonly toast = inject(FxToast)`; show toasts with `this.toast.success(summary, detail)`.',
  },
  {
    id: 'confirm-service',
    text: 'Replace `ConfirmationService` by `inject(FxConfirm)` in a field or constructor: `private readonly confirm = inject(FxConfirm)`.',
  },
  {
    id: 'dialog-service',
    text: 'Replace `DialogService` by `inject(FxDialog)` in a field or constructor: `private readonly dialog = inject(FxDialog)`.',
  },
  {
    id: 'dialog-config',
    text: 'Replace `DynamicDialogConfig` data access by `injectDialogData()` (field initializer or constructor).',
  },
  {
    id: 'toast-module',
    text: '`ToastModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-toast>` from the template.',
  },
  {
    id: 'confirm-module',
    text: '`ConfirmDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; remove `<p-confirmDialog>` from the template.',
  },
  {
    id: 'dialog-module',
    text: '`DynamicDialogModule` removed from imports – no element needed, `provideFxUi()` is enough; open dialogs with `FxDialog`.',
  },
  {
    id: 'dialog-ref',
    text: '`FxDialogRef` has only `close(result)`, `closed`, `result` and `isOpen`: this PrimeNG member has no equivalent.',
  },
];
