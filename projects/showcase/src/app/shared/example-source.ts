import { Injectable } from '@angular/core';

/** Loads the source of an example file (`pages/<page>/examples/<name>.example.ts`, copied as an asset) on demand. */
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
    // The asset glob keeps the folder structure: pages/button/examples/x.example.ts -> examples/button/examples/x.example.ts
    const [page, name] = path.split('/');
    const response = await fetch(`examples/${page}/examples/${name}.example.ts`);
    if (!response.ok) throw new Error(`Example ${path}: HTTP ${response.status}`);
    return response.text();
  }
}
