import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Compiled by vitest.global-setup.ts into <repo>/tmp/schematics.
const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');
const testing = resolve(__dirname, 'testing');

function readDir(root: string): Map<string, string> {
  const files = new Map<string, string>();
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else files.set('/' + relative(root, full).split('\\').join('/'), readFileSync(full, 'utf8'));
    }
  };
  walk(root);
  return files;
}

async function migrate(
  files: Map<string, string>,
  options: object = {},
): Promise<Map<string, string>> {
  const tree = new HostTree();
  for (const [path, content] of files) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  const result = await runner.runSchematic('primeng-migration', { path: '/', ...options }, tree);
  return new Map(result.files.map((path) => [path, result.readText(path)]));
}

const REPORT = '/flxg-migration-report.md';

describe('primeng-migration', () => {
  it('leaves files unchanged (no-op skeleton)', async () => {
    const files = new Map([['/src/a.ts', "export const a = 'x';\n"]]);
    expect(await migrate(files)).toEqual(files);
  });

  it('fails for a --path that does not exist', async () => {
    const files = new Map([['/src/a.ts', "export const a = 'x';\n"]]);
    await expect(migrate(files, { path: 'src/typo' })).rejects.toThrow('"src/typo" does not exist');
    await expect(migrate(files, { path: 'src' })).resolves.toBeDefined();
  });

  it('matches the golden files of the sample app', async () => {
    const actual = await migrate(readDir(join(testing, 'sample-app')));
    const golden = join(testing, 'sample-app.migrated');
    if (process.env['UPDATE_GOLDEN']) {
      for (const [path, content] of actual) {
        const target = join(golden, path);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, content);
      }
    }
    expect(existsSync(golden)).toBe(true);
    expect(actual).toEqual(readDir(golden));
  });

  it('is idempotent on the migrated sample app (TODOs in inline templates do not block a second run)', async () => {
    const golden = readDir(join(testing, 'sample-app.migrated'));
    const second = await migrate(golden);
    for (const [path, content] of golden)
      if (path !== REPORT) expect(second.get(path), path).toBe(content);
  });

  describe('report', () => {
    const files = new Map([
      [
        '/src/a.ts',
        "import { TagModule } from 'primeng/tag';\n@Component({ imports: [TagModule], templateUrl: './a.html' })\nclass A {}\n",
      ],
      ['/src/a.html', '<p-tag severity="help" value="x" />\n<p-tag value="y" />\n'],
    ]);

    it('counts every file once and lists the open TODOs; a second run keeps the sources', async () => {
      const first = await migrate(files);
      const report = first.get(REPORT)!;
      expect(report).toContain('- Files changed: 2');
      expect(report).toContain('| `src/a.html` |');
      expect(report).toContain('`help` and `contrast` have no equivalent');
      const second = await migrate(first);
      for (const [path, content] of first)
        if (path !== REPORT) expect(second.get(path)).toBe(content);
      expect(second.get(REPORT)).toContain('- Files changed: 0');
      expect(second.get(REPORT)).toContain('`help` and `contrast` have no equivalent');
    });

    it('is not written with the option off or when there is nothing to report', async () => {
      expect((await migrate(files, { report: false })).has(REPORT)).toBe(false);
      expect((await migrate(new Map([['/src/a.ts', 'export const a = 1;\n']]))).has(REPORT)).toBe(
        false,
      );
    });
  });
});
