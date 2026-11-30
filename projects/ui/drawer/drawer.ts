import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  TemplateRef,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { injectId } from '@flxg/ui/private';
import { FxTemplateDialog, FxTemplateDialogConfig } from '@flxg/ui/dialog';
import { DRAWER_BACKDROP, DRAWER_PANEL } from './drawer.styles';
import { FxDrawerPosition } from './drawer.types';

/**
 * Panel that slides in from a screen edge, the `<p-drawer>` / `<p-sidebar>` replacement. Built on
 * `cdk/dialog`: focus trap, Escape, backdrop, focus restore and `aria-modal` come from the CDK.
 *
 * ```html
 * <fx-drawer [(visible)]="open" header="Filters" position="right" size="24rem">
 *   …
 *   <div fxDrawerFooter><button fxButton (click)="open.set(false)">Apply</button></div>
 * </fx-drawer>
 * ```
 *
 * Give it a `header` or an `aria-label` (accessible name). `modal="false"` also drops `aria-modal`.
 *
 * CSS variables: `--fx-drawer-padding`.
 */
@Component({
  selector: 'fx-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hidden' },
  templateUrl: './drawer.html',
})
export class FxDrawer {
  private readonly injector = inject(Injector);
  protected readonly config = injectFxConfig();
  protected readonly headerId = injectId('drawer-title');

  /** Whether the drawer is open. Set to `false` by Escape, backdrop click and the × button. */
  readonly visible = model(false);
  /** Title, also the drawer's accessible name. */
  readonly header = input<string>();
  /** Accessible name when there is no `header`. A drawer needs a `header` or an `aria-label`. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Edge the drawer slides in from. */
  readonly position = input<FxDrawerPosition>('left');
  /** With a backdrop (default). `false`: no backdrop, the page stays visible; focus is still trapped. */
  readonly modal = input(true, { transform: booleanAttribute });
  /** A click on the backdrop closes the drawer. */
  readonly dismissible = input(true, { transform: booleanAttribute });
  /** Escape closes the drawer. */
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  /** Show the close (×) button. */
  readonly showCloseIcon = input(true, { transform: booleanAttribute });
  /** CSS length: width for `left` / `right`, height for `top` / `bottom`. */
  readonly size = input('20rem');
  /** Emits after the drawer opened. */
  readonly shown = output<void>();
  /** Emits after the drawer closed. */
  readonly hidden = output<void>();

  private readonly template = viewChild<TemplateRef<unknown>>('drawer');

  constructor() {
    new FxTemplateDialog(this.injector).sync(
      this.visible,
      this.template,
      () => this.dialogConfig(),
      {
        shown: () => this.shown.emit(),
        hidden: () => this.hidden.emit(),
      },
    );
  }

  private dialogConfig(): FxTemplateDialogConfig {
    const position = this.position();
    const size = this.size();
    const strategy = createGlobalPositionStrategy(this.injector);
    const horizontal = position === 'left' || position === 'right';
    if (position === 'left') strategy.top('0').start('0');
    else if (position === 'right') strategy.top('0').end('0');
    else if (position === 'bottom') strategy.bottom('0').left('0');
    else strategy.top('0').left('0');
    return {
      positionStrategy: strategy,
      width: horizontal ? size : '100%',
      height: position === 'top' || position === 'bottom' ? size : '100%',
      maxWidth: '100%',
      maxHeight: '100dvh',
      panelClass: DRAWER_PANEL[position],
      hasBackdrop: this.modal(),
      backdropClass: DRAWER_BACKDROP,
      ariaModal: this.modal(),
      ariaLabelledBy: this.header() ? this.headerId : null,
      ariaLabel: this.header() ? null : (this.ariaLabel() ?? null),
      closeOnEscape: this.closeOnEscape(),
      closeOnBackdrop: this.dismissible(),
    };
  }
}
