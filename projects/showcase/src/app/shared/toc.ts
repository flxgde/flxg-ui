import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterRenderEffect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScSection } from './section';

/** "On this page" navigation in page order, highlighting the section in view. */
@Component({
  selector: 'sc-toc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'block text-sm' },
  templateUrl: './toc.html',
})
export class ScToc {
  readonly sections = input.required<readonly ScSection[]>();

  protected readonly active = signal<string | null>(null);
  private observer?: IntersectionObserver;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());

    // Re-observe whenever the set of sections changes (after it is rendered).
    afterRenderEffect(() => {
      const ids = this.sections().flatMap((s) => [
        s.id(),
        ...(s.subsections().length > 1 ? s.subsections().map((sub) => sub.id) : []),
      ]);
      // The highlighted section may be gone after a tab switch.
      untracked(() => this.active.update((id) => (id && ids.includes(id) ? id : null)));
      this.observer?.disconnect();
      this.observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting);
          if (visible.length) {
            visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            this.active.set(visible[0].target.id);
          }
        },
        { rootMargin: '0px 0px -65% 0px' },
      );
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) this.observer.observe(el);
      }
    });
  }
}
