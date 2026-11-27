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

async function migrate(files: Map<string, string>): Promise<Map<string, string>> {
  const tree = new HostTree();
  for (const [path, content] of files) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const result = await runner.runSchematic('primeng-migration', { path: '/' }, tree);
  return new Map(result.files.map((path) => [path, result.readText(path)]));
}

describe('primeng-migration', () => {
  it('leaves files unchanged (no-op skeleton)', async () => {
    const files = new Map([['/src/a.ts', "export const a = 'x';\n"]]);
    expect(await migrate(files)).toEqual(files);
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
});
