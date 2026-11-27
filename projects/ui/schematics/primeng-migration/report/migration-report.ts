import { mergeRewrites, totalRewrites, type Rewrites } from './rewrites';

export interface FileReport {
  rewrites: Rewrites;
  /** TODO comments added by this run. */
  todos: number;
}

/** Everything one run found, collected in one place (log summary and `flxg-migration-report.md`). */
export class MigrationReport {
  scanned = 0;
  readonly files = new Map<string, FileReport>();
  readonly warnings: string[] = [];

  /** Records the changes of one file; a file touched by several steps is counted once. */
  add(file: string, rewrites: Rewrites, todos: number): void {
    const entry = this.files.get(file) ?? { rewrites: {}, todos: 0 };
    mergeRewrites(entry.rewrites, rewrites);
    entry.todos += todos;
    this.files.set(file, entry);
  }

  warn(message: string): void {
    if (!this.warnings.includes(message)) this.warnings.push(message);
  }

  get rewrites(): Rewrites {
    const sum: Rewrites = {};
    for (const entry of this.files.values()) mergeRewrites(sum, entry.rewrites);
    return sum;
  }

  get todos(): number {
    return [...this.files.values()].reduce((sum, entry) => sum + entry.todos, 0);
  }

  summary(): string {
    return `Scanned ${this.scanned} files, ${this.files.size} files changed, ${totalRewrites(this.rewrites)} rewrites, ${this.todos} TODOs added, ${this.warnings.length} warnings.`;
  }
}
