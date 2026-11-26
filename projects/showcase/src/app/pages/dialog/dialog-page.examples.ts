import { ApiRow, ScCode } from '../../shared';

export const DIALOG_CODE = {
  open: {
    ts: `// caller
const ref = this.dialog.open<EditUserDialog, User, User>(EditUserDialog, { data: user });
const result = await ref.closed; // User | undefined

// dialog component
@Component({
  imports: [FxDialogLayout, FxDialogFooter, FxButton],
  template: \`
    <fx-dialog header="Edit user">
      …
      <div fxDialogFooter>
        <button fxButton variant="text" (click)="ref.close()">Cancel</button>
        <button fxButton (click)="ref.close(changes)">Save</button>
      </div>
    </fx-dialog>\`,
})
export class EditUserDialog {
  ref = inject<FxDialogRef<User>>(FxDialogRef);
  user = injectDialogData<User>();
}`,
  },
  confirm: {
    ts: `if (await this.confirm.confirm({ header: 'Apply changes?', message: 'Settings take effect immediately.' })) {
  this.apply();
}`,
  },
  danger: {
    ts: `await this.confirm.confirm({
  header: 'Delete entry?',
  message: 'This cannot be undone.',
  severity: 'danger',
  acceptLabel: 'Delete',
});`,
  },
  disableClose: { ts: `this.dialog.open(EditUserDialog, { data: user, disableClose: true });` },
  inline: {
    html: `<button fxButton (click)="open.set(true)">Edit</button>

<fx-inline-dialog [(visible)]="open" header="Edit user" width="28rem">
  <!-- Optional: <ng-template fxDialogContent> is only created while the dialog is open -->
  <ng-template fxDialogContent>
    <input fxInput fluid [(value)]="name" />
  </ng-template>
  <div fxDialogFooter>
    <button fxButton variant="text" (click)="open.set(false)">Cancel</button>
    <button fxButton (click)="save(); open.set(false)">Save</button>
  </div>
</fx-inline-dialog>`,
    ts: `imports: [FxInlineDialog, FxDialogContent, FxDialogFooter, FxButton, FxInput],
open = signal(false);
name = signal('Ada Lovelace');`,
  },
} satisfies Record<string, ScCode>;

export const DIALOG_API: ApiRow[] = [
  { name: 'data', type: 'D', description: 'Read it inside the dialog with injectDialogData<D>().' },
  {
    name: 'width',
    type: 'string',
    default: "'32rem'",
    description: 'Width (max. viewport − 2rem).',
  },
  {
    name: 'disableClose',
    type: 'boolean',
    default: 'false',
    description: 'Escape / backdrop do not close.',
  },
  { name: 'ariaLabel', type: 'string', description: 'Only needed without an fx-dialog header.' },
  {
    name: 'autoFocus',
    type: 'string',
    default: "'first-tabbable'",
    description: 'CSS selector or CDK value.',
  },
];

export const DIALOG_REF_API: ApiRow[] = [
  {
    name: 'ref.closed',
    type: 'Promise<R | undefined>',
    description: 'Result when the dialog closes.',
  },
  { name: 'ref.result / ref.isOpen', type: 'Signal', description: 'Result and state as signals.' },
  { name: 'ref.close(result?)', type: 'method', description: 'Closes the dialog.' },
  {
    name: 'fx-dialog [header]',
    type: 'string',
    description: 'Title, automatically becomes the accessible name.',
  },
  {
    name: 'fx-dialog [closable]',
    type: 'boolean',
    default: 'true',
    description: 'Show the × button.',
  },
  { name: '[fxDialogFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '--fx-dialog-padding / --fx-overlay-radius',
    type: 'CSS',
    description: 'Padding and radius.',
  },
];

export const CONFIRM_API: ApiRow[] = [
  { name: 'message', type: 'string', description: 'Required.' },
  { name: 'header', type: 'string', description: 'Title.' },
  {
    name: 'acceptLabel / rejectLabel',
    type: 'string',
    default: 'config.labels.accept / reject',
    description: 'Button texts.',
  },
  {
    name: 'severity',
    type: "'primary' | 'danger'",
    default: "'primary'",
    description: "danger: red button, focus on 'Cancel'.",
  },
];
