import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { SC_LANGS, SC_LANG_LABELS, ScCode, ScLang } from './code';
import { copyViaSelection } from './copy-via-selection';
import { ScCodeBlock } from './code-block';
import { mediaQuery } from './media-query';
import { ScExampleSource } from './example-source';
import { ScSection, slugify } from './section';

type Tab = 'preview' | ScLang;

/**
 * A live example with its source. Tabs switch between the preview and the code.
 * With `example="page/name"` the code tab shows the whole file `pages/page/examples/name.example.ts`,
 * fetched when the tab is first opened (on `2xl` with the split view: right away); `code` holds hand-written snippets for demos without an example file.
 * Appears in the page's table of contents.
 */
@Component({
  selector: 'sc-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScCodeBlock],
  providers: [{ provide: ScSection, useExisting: ScDemo }],
  host: {
    class: 'block scroll-mt-6',
    '[id]': 'id()',
    '[style.display]': "inactive() ? 'none' : null",
  },
  templateUrl: './demo.html',
})
export class ScDemo extends ScSection {
  readonly tabId = 'examples' as const;
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly code = input<ScCode>();
  /** Path of an example file relative to `pages/`, without `.example.ts` (e.g. `button/basic`). */
  readonly example = input<string>();
  /** No live preview – only the code tabs (e.g. configuration snippets). */
  readonly codeOnly = input(false, { transform: booleanAttribute });
  /**
   * Show preview and code side by side on `2xl` screens (tabs below). Set `[split]="false"` for wide previews
   * such as tables, which keep the tab layout.
   */
  readonly split = input(true, { transform: booleanAttribute });

  readonly id = computed(() => slugify(this.title()));
  protected readonly labels = SC_LANG_LABELS;
  private readonly exampleSource = inject(ScExampleSource);
  private readonly loaded = signal<{ path: string; source: string; ok: boolean } | null>(null);
  private readonly wide = mediaQuery('(min-width: 96rem)');
  private readonly codeTabs = computed<ScLang[]>(() =>
    this.example() ? ['ts'] : SC_LANGS.filter((lang) => this.code()?.[lang]),
  );
  /** Preview and code side by side instead of tabs. */
  protected readonly isSplit = computed(
    () => this.split() && this.wide() && !this.codeOnly() && this.codeTabs().length > 0,
  );
  protected readonly tabs = computed<Tab[]>(() => [
    ...(this.codeOnly() || this.isSplit() ? [] : (['preview'] as const)),
    ...this.codeTabs(),
  ]);
  protected readonly hasTabs = computed(() => this.tabs().length > 1);
  /** The panel is a `tabpanel` only when the tabs switch it (not in split view). */
  protected readonly tabbed = computed(() => this.hasTabs() && !this.isSplit());
  /** Keeps the selection while it is still available (e.g. a chosen language across the split breakpoint). */
  protected readonly active = linkedSignal<Tab[], Tab>({
    source: this.tabs,
    computation: (tabs, prev) => (prev && tabs.includes(prev.value) ? prev.value : tabs[0]),
  });
  /**
   * Language and source of the selected code tab, `null` while the preview is shown.
   * `ready` is false for placeholder texts (loading, error), which must not be copied.
   */
  protected readonly activeCode = computed(() => {
    const lang = this.active();
    if (lang === 'preview') return null;
    const example = this.example();
    if (!example) {
      const source = this.code()?.[lang];
      return source ? { lang, source, ready: true } : null;
    }
    const loaded = this.loaded()?.path === example ? this.loaded() : null;
    return { lang, source: loaded?.source ?? '// Loading…', ready: !!loaded?.ok };
  });
  protected readonly copied = signal(false);
  private readonly announcer = inject(LiveAnnouncer);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    effect(() => {
      const path = this.example();
      if (!path || this.active() !== 'ts') return;
      // Reopening after an error retries: show the loading text instead of the stale error.
      if (untracked(() => this.loaded())?.ok === false) this.loaded.set(null);
      this.exampleSource
        .load(path)
        .then((source) => ({ path, source, ok: true }))
        .catch(() => ({ path, source: 'Source could not be loaded.', ok: false }))
        .then((result) => this.loaded.set(result));
    });
  }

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
    const code = this.activeCode();
    if (!code?.ready) return;
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(code.source);
      else copyViaSelection(code.source); // insecure context (dev server opened by IP)
    } catch {
      void this.announcer.announce('Copying the code failed', 'polite');
      return;
    }
    this.copied.set(true);
    void this.announcer.announce('Code copied to the clipboard', 'polite');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1500);
  }
}
