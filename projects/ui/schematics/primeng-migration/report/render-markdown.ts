import type { MigrationReport } from './migration-report';
import type { OpenTodo } from './open-todos';
import { REWRITE_KINDS, totalRewrites } from './rewrites';

export const REPORT_FILE = 'flxg-migration-report.md';

const shown = (file: string): string => file.replace(/^\//, '');
const cell = (text: string): string => text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

/** The Markdown written to `flxg-migration-report.md`. `open` are all TODOs left in the migrated files. */
export function renderReport(report: MigrationReport, open: Map<string, OpenTodo[]>): string {
  const lines = [
    '# PrimeNG to @flxgde/ui migration report',
    '',
    'Written by `ng g @flxgde/ui:primeng-migration`. A later run overwrites this file; it is not read by the migration.',
    '',
    `- Files scanned: ${report.scanned}`,
    `- Files changed: ${report.files.size}`,
    `- Rewrites: ${totalRewrites(report.rewrites)}`,
    `- TODOs added by this run: ${report.todos}`,
    `- TODOs open in the migrated files: ${[...open.values()].reduce((sum, list) => sum + list.length, 0)}`,
    `- Warnings: ${report.warnings.length}`,
    '',
    '## Changed files',
    '',
  ];
  if (report.files.size === 0) {
    lines.push('No file was changed by this run.', '');
  } else {
    const kinds = REWRITE_KINDS.filter((kind) => report.rewrites[kind]);
    lines.push(
      `| ${['File', ...kinds, 'TODOs added'].join(' | ')} |`,
      `| ${['---', ...kinds.map(() => '---:'), '---:'].join(' | ')} |`,
    );
    for (const [file, entry] of [...report.files].sort(([a], [b]) => a.localeCompare(b))) {
      const counts = kinds.map((kind) => String(entry.rewrites[kind] ?? 0));
      lines.push(`| \`${shown(file)}\` | ${[...counts, String(entry.todos)].join(' | ')} |`);
    }
    lines.push('');
  }
  lines.push('## Open TODOs', '');
  if (open.size === 0) {
    lines.push('None.', '');
  } else {
    lines.push(
      'Find them in the code with `grep -rn "TODO(flxg-migration)" src`.',
      '',
      '| File | Line | TODO |',
      '| --- | ---: | --- |',
    );
    for (const [file, todos] of [...open].sort(([a], [b]) => a.localeCompare(b)))
      for (const todo of todos)
        lines.push(`| \`${shown(file)}\` | ${todo.line} | ${cell(todo.text)} |`);
    lines.push('');
  }
  lines.push('## Warnings', '');
  if (report.warnings.length === 0) lines.push('None.', '');
  else lines.push(...report.warnings.map((warning) => `- ${warning}`), '');
  return lines.join('\n');
}
