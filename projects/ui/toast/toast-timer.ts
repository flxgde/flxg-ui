/** @internal Dismiss timer of one toast that can be paused (hover, focus) and keeps the remaining time. */
export class FxToastTimer {
  private remaining: number;
  private startedAt = 0;
  private handle?: ReturnType<typeof setTimeout>;

  constructor(
    life: number,
    private readonly onElapsed: () => void,
  ) {
    this.remaining = life;
    this.resume();
  }

  pause(): void {
    if (this.handle === undefined) return;
    clearTimeout(this.handle);
    this.handle = undefined;
    this.remaining -= Date.now() - this.startedAt;
  }

  resume(): void {
    if (this.handle !== undefined) return;
    this.startedAt = Date.now();
    this.handle = setTimeout(this.onElapsed, Math.max(this.remaining, 0));
  }

  cancel(): void {
    clearTimeout(this.handle);
    this.handle = undefined;
  }
}
