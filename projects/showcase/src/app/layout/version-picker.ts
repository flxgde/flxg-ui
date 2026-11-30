import { ChangeDetectionStrategy, Component, DOCUMENT, inject, signal } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';
import { buildVersion, DocsVersions, docsRoot, parseVersions, versionUrl } from './docs-versions';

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
  private readonly baseUri = inject(DOCUMENT).baseURI;
  protected readonly data = signal<DocsVersions | null>(null);

  constructor() {
    void this.load();
  }

  protected current(docs: DocsVersions): string {
    return buildVersion(this.baseUri) ?? docs.latest;
  }

  protected select(event: Event, docs: DocsVersions): void {
    const version = (event.target as HTMLSelectElement).value;
    // Every version is its own build, so switching is a full page load of that version's start page.
    location.assign(versionUrl(docsRoot(this.baseUri), version, docs.latest));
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
