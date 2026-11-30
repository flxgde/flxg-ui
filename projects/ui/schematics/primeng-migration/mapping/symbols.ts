import type { SymbolMapping } from './types';

/** Types and services of `primeng/api` and `primeng/dynamicdialog`; checked against primeng@21.1.10. */
export const symbols: SymbolMapping[] = [
  // `MenuItem` is always renamed; the TODO is only emitted in files that also use `p-breadcrumb`.
  {
    replace: 'MenuItem',
    from: 'primeng/api',
    to: '@flxgde/ui/menu',
    replaceWith: 'FxMenuItem',
    todo: 'menuitem-breadcrumb',
  },
  { replace: 'SelectItem', from: 'primeng/api', to: null, replaceWith: null, todo: 'selectitem' },
  // PrimeNG 21 has no `OrgChartNode`: `p-organization-chart` takes `TreeNode` too.
  { replace: 'TreeNode', from: 'primeng/api', to: '@flxgde/ui', replaceWith: 'FxTreeNode' },
  // Services stay in the code (decision 3: v1 only reports them with the target snippet).
  {
    replace: 'MessageService',
    from: 'primeng/api',
    to: null,
    replaceWith: null,
    todo: 'toast-service',
  },
  {
    replace: 'ConfirmationService',
    from: 'primeng/api',
    to: null,
    replaceWith: null,
    todo: 'confirm-service',
  },
  {
    replace: 'DialogService',
    from: 'primeng/dynamicdialog',
    to: null,
    replaceWith: null,
    todo: 'dialog-service',
  },
  {
    replace: 'DynamicDialogRef',
    from: 'primeng/dynamicdialog',
    to: '@flxgde/ui/dialog',
    replaceWith: 'FxDialogRef',
    todo: 'dialog-ref',
  },
  {
    replace: 'DynamicDialogConfig',
    from: 'primeng/dynamicdialog',
    to: null,
    replaceWith: null,
    todo: 'dialog-config',
  },
];
