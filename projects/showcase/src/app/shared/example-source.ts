import { Injectable } from '@angular/core';

/** Loads the source of an example file (`examples/<page>/<name>.example.ts`, copied as an asset) on demand. */
@Injectable({ providedIn: 'root' })
export class ScExampleSource {
  private readonly cache = new Map<string, Promise<string>>();

  /** Fetches the example once per path; a failed request is not cached, so reopening retries. */
  load(path: string): Promise<string> {
    let source = this.cache.get(path);
    if (!source) {
      source = this.fetch(path);
      this.cache.set(path, source);
      source.catch(() => this.cache.delete(path));
    }
    return source;
  }

  private async fetch(path: string): Promise<string> {
    const response = await fetch(`examples/${path}.example.ts`);
    // A missing asset is answered with index.html (SPA fallback) and status 200 by some servers.
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error(`Example ${path} could not be loaded (HTTP ${response.status})`);
    }
    return response.text();
  }
}
