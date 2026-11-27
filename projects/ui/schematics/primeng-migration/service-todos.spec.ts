import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

async function run(source: string): Promise<string> {
  const tree = new HostTree();
  tree.create('/s.ts', source);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/' }, tree);
  const second = await runner.runSchematic('primeng-migration', { path: '/' }, first);
  // The second run must not change anything (idempotency).
  expect(second.readText('/s.ts')).toBe(first.readText('/s.ts'));
  return first.readText('/s.ts');
}

const todosAbove = (out: string, code: string): string[] => {
  const lines = out.split(/\r?\n/);
  const i = lines.findIndex((line) => line.includes(code));
  expect(i).toBeGreaterThan(0);
  const found: string[] = [];
  for (let j = i - 1; j >= 0 && lines[j].trim().startsWith('//'); j--) found.push(lines[j]);
  return found;
};

describe('primeng-migration: service calls', () => {
  it('adds the toast snippet to constructor injection and add()', async () => {
    const out = await run(
      [
        "import { MessageService } from 'primeng/api';",
        'export class A {',
        '  constructor(private readonly messages: MessageService) {}',
        '  go() {',
        "    this.messages.add({ severity: 'success', summary: 's' });",
        '  }',
        '}',
      ].join('\n'),
    );
    expect(todosAbove(out, 'constructor(')[0]).toContain(
      'inject(FxToast).success(summary, detail)',
    );
    expect(todosAbove(out, 'this.messages.add(')[0]).toContain('inject(FxToast).success');
    expect(out).toContain("this.messages.add({ severity: 'success', summary: 's' });");
  });

  it('adds the confirm snippet to inject() and confirm()', async () => {
    const out = await run(
      [
        "import { ConfirmationService } from 'primeng/api';",
        'export class B {',
        '  private readonly confirmation = inject(ConfirmationService);',
        '  go() {',
        '    this.confirmation.confirm({ message: "m" });',
        '  }',
        '}',
      ].join('\n'),
    );
    expect(todosAbove(out, 'private readonly confirmation')[0]).toContain('inject(FxConfirm)');
    expect(todosAbove(out, 'this.confirmation.confirm(')[0]).toContain('await inject(FxConfirm)');
  });

  it('adds the dialog snippets to DialogService.open() and DynamicDialogConfig', async () => {
    const out = await run(
      [
        "import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';",
        'export class C {',
        '  private readonly dialogs = inject(DialogService);',
        '  constructor(readonly config: DynamicDialogConfig) {}',
        '  go() {',
        '    return this.dialogs.open(Comp, { data: this.config.data });',
        '  }',
        '}',
      ].join('\n'),
    );
    expect(todosAbove(out, 'return this.dialogs.open(')[0]).toContain('inject(FxDialog).open');
    expect(todosAbove(out, 'constructor(')[0]).toContain('injectDialogData()');
  });

  it('does not touch calls on other receivers with the same method name', async () => {
    const out = await run(
      [
        "import { MessageService } from 'primeng/api';",
        'export class D {',
        '  constructor(private readonly messages: MessageService, private readonly list: Set<string>) {}',
        '  go() {',
        "    this.list.add('x');",
        '    inject(MessageService).clear();',
        '  }',
        '}',
      ].join('\n'),
    );
    expect(out).not.toMatch(/TODO[^\n]*\n\s*this\.list\.add/);
    expect(todosAbove(out, 'inject(MessageService).clear()')[0]).toContain('FxToast).clear()');
  });

  it('flags provider entries and keeps CRLF line endings', async () => {
    const out = await run(
      [
        "import { MessageService, ConfirmationService } from 'primeng/api';",
        '@Component({ providers: [MessageService, ConfirmationService] })',
        'export class E {}',
        '',
      ].join('\r\n'),
    );
    const todos = out.match(/TODO\(flxg-migration\): [^\r\n]*providedIn: 'root'/g) ?? [];
    expect(todos).toHaveLength(2);
    expect(out.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });
});
