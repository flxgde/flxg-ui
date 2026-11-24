import { ChangeDetectionStrategy, Component, contentChildren, input } from '@angular/core';
import { ScSection } from './section';
import { ScToc } from './toc';

/** Docs page: header, content and a table of contents built from all contained sections. */
@Component({
  selector: 'sc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScToc],
  host: { class: 'flex gap-10' },
  templateUrl: './page.html',
})
export class ScPage {
  readonly title = input.required<string>();
  readonly importPath = input<string>();
  readonly symbols = input<string>();

  protected readonly sections = contentChildren(ScSection, { descendants: true });
}
