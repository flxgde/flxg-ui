import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ScLang } from './code';
import { ScHighlighter } from './highlighter';

/** Highlighted code. Shows plain text until the highlighter has loaded. */
@Component({
  selector: 'sc-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'sc-code block min-w-0 overflow-x-auto bg-fx-bg-muted p-4 text-[0.8125rem] leading-relaxed',
  },
  template: `
    @if (html(); as html) {
      <div [innerHTML]="html"></div>
    } @else {
      <pre class="m-0"><code>{{ code() }}</code></pre>
    }
  `,
})
export class ScCodeBlock {
  private readonly highlighter = inject(ScHighlighter);
  private readonly sanitizer = inject(DomSanitizer);

  readonly code = input.required<string>();
  readonly lang = input.required<ScLang>();
  protected readonly html = signal<SafeHtml | null>(null);

  constructor() {
    effect((onCleanup) => {
      const [code, lang] = [this.code(), this.lang()];
      let cancelled = false;
      onCleanup(() => (cancelled = true));
      this.html.set(null);
      void this.highlighter.highlight(code, lang).then((html) => {
        // Shiki escapes the code and emits inline color styles, which Angular's sanitizer would strip.
        if (!cancelled) this.html.set(this.sanitizer.bypassSecurityTrustHtml(html));
      });
    });
  }
}
