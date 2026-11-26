import { Injectable, signal } from '@angular/core';
import { FxToastTimer } from './toast-timer';
import { FxToastMessage } from './toast.types';

/** @internal State shared by `FxToast` and the container (avoids a service ↔ component cycle). */
@Injectable({ providedIn: 'root' })
export class FxToastStore {
  readonly messages = signal<FxToastMessage[]>([]);
  private readonly timers = new Map<number, FxToastTimer>();

  add(message: FxToastMessage): void {
    this.messages.update((list) => [...list, message]);
    if (message.life > 0) {
      this.timers.set(message.id, new FxToastTimer(message.life, () => this.dismiss(message.id)));
    }
  }

  dismiss(id: number): void {
    this.timers.get(id)?.cancel();
    this.timers.delete(id);
    this.messages.update((list) => list.filter((m) => m.id !== id));
  }

  clear(): void {
    this.timers.forEach((timer) => timer.cancel());
    this.timers.clear();
    this.messages.set([]);
  }

  /** Pauses (`true`) or resumes (`false`) the dismiss timer, e.g. while the toast is hovered. */
  hold(id: number, held: boolean): void {
    const timer = this.timers.get(id);
    if (held) timer?.pause();
    else timer?.resume();
  }
}
