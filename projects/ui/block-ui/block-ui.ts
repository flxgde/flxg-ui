import { OverlayRef, createGlobalPositionStrategy, createOverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { FxSpinner } from '@flxgde/ui/spinner';

/**
 * Blocks a region (or the whole page) while something is in progress: the content becomes
 * `inert` and a mask with a spinner covers it.
 *
 * ```html
 * <fx-block-ui [blocked]="saving()">
 *   <form>…</form>
 * </fx-block-ui>
 *
 * <fx-block-ui fullScreen [blocked]="exporting()" />
 * ```
 *
 * Replace the spinner by projecting `[fxBlockUiContent]`. In `fullScreen` mode the mask is a CDK
 * overlay; keyboard focus behind it is **not** trapped. CSS variables: `--fx-block-ui-bg`.
 */
@Component({
  selector: 'fx-block-ui',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxSpinner],
  host: { class: 'relative isolate block' },
  templateUrl: './block-ui.html',
})
export class FxBlockUi {
  private readonly injector = inject(Injector);
  private readonly viewContainer = inject(ViewContainerRef);
  private overlayRef?: OverlayRef;

  readonly blocked = input(false, { transform: booleanAttribute });
  /** Cover the whole page instead of this element. */
  readonly fullScreen = input(false, { transform: booleanAttribute });

  protected readonly maskTemplate = viewChild.required<TemplateRef<unknown>>('mask');
  protected readonly inertContent = computed(() => this.blocked() && !this.fullScreen());

  constructor() {
    effect(() => {
      const show = this.blocked() && this.fullScreen();
      untracked(() => (show ? this.attach() : this.overlayRef?.detach()));
    });
    inject(DestroyRef).onDestroy(() => this.overlayRef?.dispose());
  }

  private attach(): void {
    this.overlayRef ??= createOverlayRef(this.injector, {
      positionStrategy: createGlobalPositionStrategy(this.injector).top('0').left('0'),
      width: '100%',
      height: '100%',
    });
    if (!this.overlayRef.hasAttached()) {
      this.overlayRef.attach(new TemplatePortal(this.maskTemplate(), this.viewContainer));
    }
  }
}
