import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

async function run(files: Record<string, string>, tree = new HostTree()) {
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/', report: false }, tree);
  const second = await runner.runSchematic(
    'primeng-migration',
    { path: '/', report: false },
    first,
  );
  const read = (path: string) => first.readText(path);
  // The second run must not change anything (idempotency).
  for (const path of Object.keys(files)) expect(second.readText(path)).toBe(read(path));
  return read;
}

describe('primeng-migration: TypeScript', () => {
  it('rewrites a standalone component and merges into an existing @flxgde/ui import', async () => {
    const read = await run({
      '/a.ts': [
        "import { FxTag } from '@flxgde/ui/tag';",
        "import { TagModule } from 'primeng/tag';",
        "import { InputTextModule } from 'primeng/inputtext';",
        "import { TextareaModule } from 'primeng/textarea';",
        '@Component({ imports: [TagModule, InputTextModule, TextareaModule] })',
        'export class A {}',
      ].join('\n'),
    });
    const out = read('/a.ts');
    expect(out).toContain("import { FxTag } from '@flxgde/ui/tag';");
    expect(out).toContain("import { FxInput } from '@flxgde/ui/input';");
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
    expect(out).toContain("import { FxTableModule, FX_TABLE, FxTable } from '@flxgde/ui/table';");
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
    expect(out).toContain("import { FxButton } from '@flxgde/ui/button';");
    expect(out).toMatch(/\/\/ TODO\(flxg-migration\): `Ripple` has no @flxgde\/ui mapping/);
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
    expect(out).toMatch(/\/\/ TODO\(flxg-migration\): `ToastModule` removed from imports/);
    expect(out).toContain('imports: []');
    expect(out).toContain("import { FxMenuItem } from '@flxgde/ui/menu';");
    expect(out).toContain('items: FxMenuItem[]');
  });

  it('adds the breadcrumb TODO only when the template uses p-breadcrumb', async () => {
    const read = await run({
      '/with.ts':
        "import { MenuItem } from 'primeng/api';\n@Component({ templateUrl: './with.html' })\nclass W { m: MenuItem[] = []; }",
      '/with.html': '<p-breadcrumb [model]="m" />',
      '/without.ts':
        "import { MenuItem } from 'primeng/api';\n@Component({ template: '<p-tag />' })\nclass X { m: MenuItem[] = []; }",
    });
    expect(read('/with.ts')).toContain('TODO(flxg-migration): Inside `<p-breadcrumb [model]>`');
    expect(read('/without.ts')).not.toContain('TODO');
  });

  describe('decorator arrays', () => {
    it('drops the trailing comma when the only element is removed', async () => {
      const read = await run({
        '/a.ts':
          "import { ToastModule } from 'primeng/toast';\n@Component({ imports: [ToastModule,] })\nclass A {}",
        '/b.ts':
          "import { ToastModule } from 'primeng/toast';\n@Component({\n  imports: [\n    ToastModule,\n  ],\n})\nclass B {}",
      });
      expect(read('/a.ts')).toContain('imports: []');
      expect(read('/b.ts')).not.toMatch(/\[\s*,/);
      expect(read('/b.ts')).toMatch(/imports: \[\s*\]/);
    });

    it('keeps comments after a removed element', async () => {
      const read = await run({
        '/c.ts': [
          "import { ToastModule } from 'primeng/toast';",
          "import { TagModule } from 'primeng/tag';",
          '@Component({',
          '  imports: [',
          '    ToastModule, // keep me',
          '    TagModule,',
          '  ],',
          '})',
          'class C {}',
        ].join('\n'),
      });
      const out = read('/c.ts');
      expect(out).toContain('// keep me');
      expect(out).toContain('FxTag,');
      expect(out).not.toContain('ToastModule,');
    });

    it('puts the TODO of a single-line decorator above the decorator', async () => {
      const read = await run({
        '/d.ts':
          "import { ToastModule } from 'primeng/toast';\n@Component({ imports: [ToastModule] })\nclass D {}",
      });
      expect(read('/d.ts')).toMatch(/\/\/ TODO\(flxg-migration\): `ToastModule`[^\n]*\n@Component/);
    });
  });

  describe('references', () => {
    it('rewrites shorthand properties and keeps re-exported imports', async () => {
      const read = await run({
        '/s.ts': [
          "import { TagModule } from 'primeng/tag';",
          "import { TableModule } from 'primeng/table';",
          'export const deps = { TagModule };',
          'export { TableModule };',
        ].join('\n'),
      });
      const out = read('/s.ts');
      expect(out).toContain('{ TagModule: FxTag }');
      expect(out).toContain("import { TableModule } from 'primeng/table';");
      expect(out).toMatch(/TODO\(flxg-migration\): `TableModule` is re-exported/);
    });

    it('ignores shadowed names', async () => {
      const read = await run({
        '/h.ts': [
          "import { TagModule } from 'primeng/tag';",
          "import { MenuItem } from 'primeng/api';",
          'export function f(TagModule: number) { return TagModule + 1; }',
          'export function g() { const MenuItem = 1; return MenuItem; }',
          'export const t: MenuItem[] = [];',
          '@Component({ imports: [TagModule] })',
          'class H {}',
        ].join('\n'),
      });
      const out = read('/h.ts');
      expect(out).toContain('f(TagModule: number) { return TagModule + 1; }');
      expect(out).toContain('const MenuItem = 1; return MenuItem;');
      expect(out).toContain('t: FxMenuItem[]');
      expect(out).toContain('imports: [FxTag]');
    });
  });

  describe('import declarations', () => {
    it('keeps `import type` and a default binding of a partly migrated line', async () => {
      const read = await run({
        '/i.ts': [
          "import type { MenuItem, SelectItem } from 'primeng/api';",
          "import Foo, { TagModule } from 'primeng/tag';",
          'export const a: MenuItem[] = [];',
          'export const b: SelectItem[] = [];',
          'export const c = Foo;',
          '@Component({ imports: [TagModule] })',
          'class I {}',
        ].join('\n'),
      });
      const out = read('/i.ts');
      expect(out).toContain("import type { SelectItem } from 'primeng/api';");
      expect(out).toContain("import Foo from 'primeng/tag';");
      expect(out).toContain("import { FxTag } from '@flxgde/ui/tag';");
    });

    it('reuses a type-only import of the target entry instead of importing the name twice', async () => {
      const read = await run({
        '/t.ts': [
          "import type { FxTag, FxTagVariant } from '@flxgde/ui/tag';",
          "import { TagModule } from 'primeng/tag';",
          'export const a: FxTagVariant | undefined = undefined;',
          '@Component({ imports: [TagModule] })',
          'class T {}',
        ].join('\n'),
      });
      const out = read('/t.ts');
      expect(out.match(/^import.*FxTag.*/gm)).toEqual([
        "import { FxTag, type FxTagVariant } from '@flxgde/ui/tag';",
      ]);
    });

    it('uses the file line endings for removed lines and TODOs', async () => {
      const read = await run({
        '/e.ts': [
          "import { ToastModule } from 'primeng/toast';",
          "import { TagModule } from 'primeng/tag';",
          '@Component({ imports: [ToastModule, TagModule] })',
          'class E {}',
          '',
        ].join('\r\n'),
      });
      const out = read('/e.ts');
      expect(out).toContain('TODO(flxg-migration)');
      expect(out.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    });

    it('adds a TODO for namespace imports and re-exports from primeng', async () => {
      const read = await run({
        '/n.ts':
          "import * as P from 'primeng/api';\nexport { TagModule } from 'primeng/tag';\nexport const x = P;",
      });
      const out = read('/n.ts');
      expect(out).toContain("import * as P from 'primeng/api';");
      expect(out).toContain("export { TagModule } from 'primeng/tag';");
      expect(out.match(/TODO\(flxg-migration\)/g)).toHaveLength(2);
    });
  });

  it('adds no second TODO when prettier moved the code below a TODO written above a one-line decorator', async () => {
    const source = [
      "import { ConfirmationService } from 'primeng/api';",
      "@Component({ selector: 'a', providers: [{ provide: ConfirmationService, useClass: ConfirmationService }] })",
      'export class A {}',
      '',
    ].join('\n');
    const tree = new HostTree();
    tree.create('/a.ts', source);
    const runner = new SchematicTestRunner('@flxgde/ui', collection);
    const options = { path: '/', report: false };
    const first = runner.runSchematic('primeng-migration', options, tree);
    const text = (await first).readText('/a.ts');
    const formatted = text
      .replace('({ selector', '({\n  selector')
      .replace(
        ', providers: [{ provide: ConfirmationService, useClass: ConfirmationService }] })',
        ',\n  providers: [\n    { provide: ConfirmationService, useClass: ConfirmationService },\n  ],\n})',
      );
    expect(formatted).not.toBe(text);
    const again = new HostTree();
    again.create('/a.ts', formatted);
    const second = await runner.runSchematic('primeng-migration', options, again);
    expect(second.readText('/a.ts').match(/TODO\(flxg-migration\)/g)).toHaveLength(
      text.match(/TODO\(flxg-migration\)/g)!.length,
    );
  });

  it('gives a second identical call next to a migrated one its own TODO on re-run', async () => {
    const source = [
      "import { MessageService } from 'primeng/api';",
      'export class A {',
      '  constructor(private readonly messages: MessageService) {}',
      '  go() {',
      "    this.messages.add({ severity: 'success', summary: 's' });",
      '  }',
      '}',
      '',
    ].join('\n');
    const tree = new HostTree();
    tree.create('/a.ts', source);
    const runner = new SchematicTestRunner('@flxgde/ui', collection);
    const options = { path: '/', report: false };
    const first = await runner.runSchematic('primeng-migration', options, tree);
    const call = "    this.messages.add({ severity: 'success', summary: 's' });\n";
    const edited = new HostTree();
    edited.create('/a.ts', first.readText('/a.ts').replace(call, call + call));
    const second = await runner.runSchematic('primeng-migration', options, edited);
    const out = second.readText('/a.ts');
    const lines = out.split('\n');
    const calls = lines.flatMap((line, i) => (line.includes('this.messages.add(') ? [i] : []));
    expect(calls).toHaveLength(2);
    for (const i of calls) expect(lines[i - 1]).toContain('TODO(flxg-migration)');
    const third = await runner.runSchematic('primeng-migration', options, second);
    expect(third.readText('/a.ts')).toBe(out);
  });

  it('writes one TODO above a decorator whose imports and exports both name a removed module', async () => {
    const tree = new HostTree();
    tree.create(
      '/m.ts',
      "import { ToastModule } from 'primeng/toast';\n@NgModule({ imports: [ToastModule], exports: [ToastModule] })\nexport class M {}\n",
    );
    const runner = new SchematicTestRunner('@flxgde/ui', collection);
    const out = await runner.runSchematic('primeng-migration', { path: '/', report: false }, tree);
    expect(out.readText('/m.ts').match(/`ToastModule` removed/g)).toHaveLength(1);
  });
});
