import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

async function run(files: Record<string, string>, tree = new HostTree()) {
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/' }, tree);
  const second = await runner.runSchematic('primeng-migration', { path: '/' }, first);
  const read = (path: string) => first.readText(path);
  // The second run must not change anything (idempotency).
  for (const path of Object.keys(files)) expect(second.readText(path)).toBe(read(path));
  return read;
}

describe('primeng-migration: TypeScript', () => {
  it('rewrites a standalone component and merges into an existing @flxg/ui import', async () => {
    const read = await run({
      '/a.ts': [
        "import { FxTag } from '@flxg/ui/tag';",
        "import { TagModule } from 'primeng/tag';",
        "import { InputTextModule } from 'primeng/inputtext';",
        "import { TextareaModule } from 'primeng/textarea';",
        '@Component({ imports: [TagModule, InputTextModule, TextareaModule] })',
        'export class A {}',
      ].join('\n'),
    });
    const out = read('/a.ts');
    expect(out).toContain("import { FxTag } from '@flxg/ui/tag';");
    expect(out).toContain("import { FxInput } from '@flxg/ui/input';");
    expect(out).toContain('imports: [FxTag, FxInput]');
    expect(out).not.toContain('primeng');
  });

  it('uses the module and the bundle depending on the decorator', async () => {
    const read = await run({
      '/m.ts': [
        "import { TableModule, Table } from 'primeng/table';",
        '@NgModule({ imports: [TableModule], exports: [TableModule] })',
        'export class M {}',
        '@Component({ imports: [TableModule, Table] })',
        'export class C {}',
      ].join('\n'),
    });
    const out = read('/m.ts');
    expect(out).toContain("import { FxTableModule, FX_TABLE, FxTable } from '@flxg/ui/table';");
    expect(out).toContain('@NgModule({ imports: [FxTableModule], exports: [FxTableModule] })');
    expect(out).toContain('@Component({ imports: [FX_TABLE, FxTable] })');
  });

  it('keeps unmapped symbols of a mixed import line and adds a TODO', async () => {
    const read = await run({
      '/u.ts': [
        "import { ButtonModule, Ripple } from 'primeng/button';",
        '@Component({ imports: [ButtonModule, Ripple] })',
        'export class U {}',
      ].join('\n'),
    });
    const out = read('/u.ts');
    expect(out).toContain("import { Ripple } from 'primeng/button';");
    expect(out).toContain("import { FxButton } from '@flxg/ui/button';");
    expect(out).toMatch(/\/\/ TODO\(flxg-migration\): `Ripple` has no @flxg\/ui mapping/);
    expect(out).toContain('imports: [FxButton, Ripple]');
  });

  it('removes ToastModule from imports with a TODO and renames types', async () => {
    const read = await run({
      '/t.ts': [
        "import { ToastModule } from 'primeng/toast';",
        "import { MenuItem } from 'primeng/api';",
        '@Component({ imports: [ToastModule] })',
        'export class T { items: MenuItem[] = []; }',
      ].join('\n'),
    });
    const out = read('/t.ts');
    expect(out).toMatch(/\/\/ TODO\(flxg-migration\): `ToastModule` was removed/);
    expect(out).toContain('imports: []');
    expect(out).toContain("import { FxMenuItem } from '@flxg/ui/menu';");
    expect(out).toContain('items: FxMenuItem[]');
  });

  it('adds the breadcrumb TODO only when the template uses p-breadcrumb', async () => {
    const read = await run({
      '/with.ts':
        "import { MenuItem } from 'primeng/api';\n@Component({ templateUrl: './with.html' })\nclass W { m: MenuItem[] = []; }",
      '/with.html': '<p-breadcrumb [model]="m" />',
      '/without.ts':
        "import { MenuItem } from 'primeng/api';\n@Component({ template: '<p-menu />' })\nclass X { m: MenuItem[] = []; }",
    });
    expect(read('/with.ts')).toContain('TODO(flxg-migration): Inside `<p-breadcrumb [model]>`');
    expect(read('/without.ts')).not.toContain('TODO');
  });
});
