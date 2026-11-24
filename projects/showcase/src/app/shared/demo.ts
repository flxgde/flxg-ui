import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { SC_LANGS, SC_LANG_LABELS, ScCode, ScLang } from './code';
import { ScCodeBlock } from './code-block';
import { ScSection, slugify } from './section';

type Tab = 'preview' | ScLang;

/**
 * A live example with its source. Tabs switch between the preview and one tab per language.
 * Appears in the page's table of contents.
 */
@Component({
  selector: 'sc-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScCodeBlock],
  providers: [{ provide: ScSection, useExisting: ScDemo }],
  host: { class: 'block scroll-mt-6', '[id]': 'id()' },
  templateUrl: './demo.html',
})
export class ScDemo extends ScSection {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly code = input<ScCode>();
  /** No live preview – only the code tabs (e.g. configuration snippets). */
  readonly codeOnly = input(false, { transform: booleanAttribute });

  readonly id = computed(() => slugify(this.title()));
  protected readonly labels = SC_LANG_LABELS;
  protected readonly tabs = computed<Tab[]>(() => [
    ...(this.codeOnly() ? [] : (['preview'] as const)),
    ...SC_LANGS.filter((lang) => this.code()?.[lang]),
  ]);
  protected readonly active = linkedSignal<Tab>(() => this.tabs()[0]);
  /** Language and source of the selected code tab, `null` while the preview is shown. */
  protected readonly activeCode = computed(() => {
    const lang = this.active();
    const source = lang === 'preview' ? undefined : this.code()?.[lang];
    return lang !== 'preview' && source ? { lang, source } : null;
  });
  protected readonly copied = signal(false);

  protected select(tab: Tab): void {
    this.active.set(tab);
    this.copied.set(false);
  }

  /** Arrow-key navigation between tabs (WAI-ARIA tabs pattern). */
  protected move(event: Event, delta: number): void {
    const tabs = this.tabs();
    const next = tabs[(tabs.indexOf(this.active()) + delta + tabs.length) % tabs.length];
    this.select(next);
    const list = (event.currentTarget as HTMLElement).closest('[role=tablist]');
    list?.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.activeCode()?.source ?? '');
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}
