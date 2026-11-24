import { Injectable, signal } from '@angular/core';
import { FxToastMessage } from './toast.types';

/** @internal State shared by `FxToast` and the container (avoids a service ↔ component cycle). */
@Injectable({ providedIn: 'root' })
export class FxToastStore {
  readonly messages = signal<FxToastMessage[]>([]);

  dismiss(id: number): void {
    this.messages.update((list) => list.filter((m) => m.id !== id));
  }
}
