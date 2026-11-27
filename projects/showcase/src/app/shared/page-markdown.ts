import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { FxButton } from '@flxg/ui/button';

/** "Copy as Markdown" and "View as Markdown" for a page whose markdown file is served under `url`. */
@Component({
  selector: 'sc-page-markdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  host: { class: 'flex flex-wrap items-center gap-2' },
  template: `
    <button
      fxButton
      type="button"
      variant="outlined"
      severity="secondary"
      size="sm"
      (click)="copy()"
    >
      {{ copied() ? 'Copied' : 'Copy as Markdown' }}
    </button>
    <a fxButton variant="text" severity="secondary" size="sm" [href]="url()" target="_blank"
      >View as Markdown<span class="sr-only"> (opens in a new tab)</span></a
    >
  `,
})
export class ScPageMarkdown {
  /** Relative URL of the markdown file, e.g. `llms/components/button.md`. */
  readonly url = input.required<string>();
  protected readonly copied = signal(false);
  private readonly announcer = inject(LiveAnnouncer);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    try {
      const response = fetch(this.url()).then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r;
      });
      const text = response.then((r) => r.text());
      if (!navigator.clipboard) {
        copyViaSelection(await text); // insecure context (dev server opened by IP): no Clipboard API
      } else if (typeof ClipboardItem === 'undefined') {
        await navigator.clipboard.writeText(await text);
      } else {
        // Safari only allows the write inside the click, so the clipboard gets the pending blob. The blob is
        // re-typed: Chrome rejects a blob whose type (`text/markdown` from the server) differs from the key.
        const blob = text.then((t) => new Blob([t], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      }
    } catch {
      void this.announcer.announce('Copying the markdown failed', 'polite');
      return;
    }
    this.copied.set(true);
    void this.announcer.announce('Markdown copied to the clipboard', 'polite');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 2000);
  }
}

/** Legacy copy through a hidden textarea, for contexts without `navigator.clipboard`. */
function copyViaSelection(text: string): void {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.append(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('copy command failed');
}
