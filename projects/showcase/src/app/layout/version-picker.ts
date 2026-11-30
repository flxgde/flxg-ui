import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
  InjectionToken,
  isDevMode,
  signal,
} from '@angular/core';
import { FxInput } from '@flxgde/ui/input';
import { buildVersion, DocsVersions, docsRoot, parseVersions, versionUrl } from './docs-versions';

/** Whether to look for `versions.json`: off in dev mode (`npm start` has none), overridable in tests. */
export const FETCH_DOCS_VERSIONS = new InjectionToken<boolean>('FETCH_DOCS_VERSIONS', {
  factory: () => !isDevMode(),
});

/**
 * Switches between the docs of the released versions. Reads `versions.json` from the docs root and renders
 * nothing when it is missing (`npm start`, local builds), so the showcase works without it.
 */
@Component({
  selector: 'sc-version-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput],
  template: `
    @if (data(); as docs) {
      <select fxInput fxSize="sm" aria-label="Docs version" (change)="select($event, docs)">
        @for (version of docs.versions; track version) {
          <option [value]="version" [selected]="version === current(docs)">
            v{{ version }}{{ version === docs.latest ? ' (latest)' : '' }}
          </option>
        }
      </select>
    }
  `,
})
export class VersionPicker {
  private readonly document = inject(DOCUMENT);
  private readonly baseUri = this.document.baseURI;
  protected readonly data = signal<DocsVersions | null>(null);

  constructor() {
    if (inject(FETCH_DOCS_VERSIONS)) void this.load();
  }

  protected current(docs: DocsVersions): string {
    return buildVersion(this.baseUri) ?? docs.latest;
  }

  protected select(event: Event, docs: DocsVersions): void {
    const version = (event.target as HTMLSelectElement).value;
    // Every version is its own build, so switching is a full page load of that version's start page.
    this.document.location.assign(versionUrl(docsRoot(this.baseUri), version, docs.latest));
  }

  private async load(): Promise<void> {
    try {
      const response = await fetch(`${docsRoot(this.baseUri)}versions.json`);
      if (response.ok) this.data.set(parseVersions(await response.json()));
    } catch {
      // No versions.json: no picker.
    }
  }
}
