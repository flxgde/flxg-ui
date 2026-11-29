import { Injector, TemplateRef, ViewContainerRef, afterNextRender } from '@angular/core';
import { FxDropdown } from './dropdown';
import { FxDropdownCloseReason } from './listbox.types';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

/** What an owner (Select, MultiSelect, TreeSelect) hands to its `FxDropdownTrigger`. */
export interface FxDropdownTriggerOptions {
  trigger: () => HTMLElement;
  panel: () => TemplateRef<unknown>;
  isDisabled: () => boolean;
  markTouched: () => void;
  /** Runs after the popup was rendered (move the focus into it). */
  afterOpen: () => void;
  /** Runs when the popup closed, before the focus returns to the trigger. */
  onClosed?: () => void;
}

/**
 * Open / close logic of a trigger element with a popup, shared by Select, MultiSelect and TreeSelect (composition,
 * like `FxDropdown`): opens on the usual keys, marks the control touched on close and returns the focus to the
 * trigger unless the user clicked outside. Building block, not part of the documented API.
 */
export class FxDropdownTrigger {
  private readonly dropdown: FxDropdown;
  readonly isOpen: FxDropdown['isOpen'];

  constructor(
    private readonly injector: Injector,
    private readonly vcr: ViewContainerRef,
    private readonly options: FxDropdownTriggerOptions,
  ) {
    this.dropdown = new FxDropdown(injector, (reason) => this.afterClose(reason));
    this.isOpen = this.dropdown.isOpen;
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  open(): void {
    if (this.options.isDisabled() || this.isOpen()) return;
    this.dropdown.open(this.options.trigger(), this.options.panel(), this.vcr);
    afterNextRender(() => this.options.afterOpen(), { injector: this.injector });
  }

  close(): void {
    this.dropdown.close();
  }

  focus(): void {
    this.options.trigger().focus();
  }

  /** Opens on arrow keys, Enter and Space; returns whether the key was handled. */
  handleClosedKeydown(event: KeyboardEvent): boolean {
    if (this.isOpen() || !OPEN_KEYS.includes(event.key)) return false;
    event.preventDefault();
    this.open();
    return true;
  }

  handleBlur(): void {
    if (!this.isOpen()) this.options.markTouched();
  }

  private afterClose(reason: FxDropdownCloseReason): void {
    this.options.onClosed?.();
    this.options.markTouched();
    if (reason !== 'outside') this.focus();
  }
}
