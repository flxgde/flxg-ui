import { LiveAnnouncer } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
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
      >View as Markdown</a
    >
  `,
})
export class ScPageMarkdown {
  /** Relative URL of the markdown file, e.g. `llms/components/button.md`. */
  readonly url = input.required<string>();
  protected readonly copied = signal(false);
  private readonly announcer = inject(LiveAnnouncer);

  protected async copy(): Promise<void> {
    try {
      const response = await fetch(this.url());
      if (!response.ok) throw new Error(String(response.status));
      await navigator.clipboard.writeText(await response.text());
    } catch {
      void this.announcer.announce('Copying the markdown failed', 'polite');
      return;
    }
    this.copied.set(true);
    void this.announcer.announce('Markdown copied to the clipboard', 'polite');
    setTimeout(() => this.copied.set(false), 2000);
  }
}
