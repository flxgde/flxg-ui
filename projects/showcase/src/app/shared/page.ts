import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScPageTab } from './page-tab';
import { ScSection } from './section';
import { ScToc } from './toc';

/**
 * Docs page: header, content and a table of contents built from all contained sections.
 * Pages with `sc-api` sections get the tabs "Examples | API" (`?tab=api`).
 */
@Component({
  selector: 'sc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScToc, RouterLink],
  providers: [ScPageTab],
  host: { class: 'flex gap-10' },
  templateUrl: './page.html',
})
export class ScPage {
  readonly title = input.required<string>();
  readonly importPath = input<string>();
  readonly symbols = input<string>();
  /** Set `[toc]="false"` to drop the table of contents (pages that need the width). */
  readonly toc = input(true, { transform: booleanAttribute });

  private readonly pageTab = inject(ScPageTab);
  protected readonly tab = this.pageTab.tab;
  protected readonly hasApi = this.pageTab.hasApi;
  protected readonly pageTabs = [
    { id: 'examples', label: 'Examples' },
    { id: 'api', label: 'API' },
  ] as const;
  private readonly allSections = contentChildren(ScSection, { descendants: true });
  /** Sections of the active tab, for the table of contents. */
  protected readonly sections = computed(() => this.allSections().filter((s) => !s.inactive()));
  protected readonly hasToc = computed(
    () => this.sections().length > 1 || this.sections().some((s) => s.subsections().length > 1),
  );
}
