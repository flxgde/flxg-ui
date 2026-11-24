import { ApiRow, ScCode } from '../../shared';

export const BLOCK_UI_CODE = {
  region: {
    html: `<fx-block-ui [blocked]="saving()">
  <form>…</form>
</fx-block-ui>`,
    ts: `protected readonly saving = signal(false);

protected async save(): Promise<void> {
  this.saving.set(true);
  await this.api.save();
  this.saving.set(false);
}`,
  },
  content: {
    html: `<fx-block-ui [blocked]="saving()">
  <form>…</form>
  <span fxBlockUiContent>Saving…</span>
</fx-block-ui>`,
  },
  page: {
    html: `<fx-block-ui fullScreen [blocked]="exporting()" />`,
  },
} satisfies Record<string, ScCode>;

export const BLOCK_UI_API: ApiRow[] = [
  {
    name: 'blocked',
    type: 'boolean',
    default: 'false',
    description: 'Shows the mask. The content becomes `inert` and `aria-busy`.',
  },
  {
    name: 'fullScreen',
    type: 'boolean',
    default: 'false',
    description:
      'Covers the whole page with an overlay. Keyboard focus behind the mask is not trapped.',
  },
  {
    name: '[fxBlockUiContent]',
    type: 'Slot',
    description: 'Replaces the spinner in the mask.',
  },
  {
    name: '--fx-block-ui-bg',
    type: 'CSS',
    default: 'translucent var(--fx-bg)',
    description: 'Mask color.',
  },
];
