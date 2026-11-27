import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

async function run(source: string): Promise<string> {
  const tree = new HostTree();
  tree.create('/s.ts', source);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/', report: false }, tree);
  const second = await runner.runSchematic(
    'primeng-migration',
    { path: '/', report: false },
    first,
  );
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
    expect(todosAbove(out, 'constructor(')[0]).toContain('`inject(FxToast)`');
    expect(todosAbove(out, 'this.messages.add(')[0]).toContain(
      'this.toast.success(summary, detail)',
    );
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
    expect(todosAbove(out, 'this.confirmation.confirm(')[0]).toContain(
      'await this.confirm.confirm',
    );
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
    expect(todosAbove(out, 'return this.dialogs.open(')[0]).toContain('this.dialog.open');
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
    expect(todosAbove(out, 'inject(MessageService).clear()')[0]).toContain('this.toast.clear()');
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

  it('keeps call-site snippets valid in methods (no bare inject().method())', async () => {
    const out = await run(
      [
        "import { MessageService, ConfirmationService } from 'primeng/api';",
        "import { DialogService } from 'primeng/dynamicdialog';",
        'export class F {',
        '  constructor(a: MessageService, b: ConfirmationService, c: DialogService) {}',
        '  go() {',
        '    this.a.add({}); this.a.clear(); this.b.confirm({}); this.c.open(X);',
        '  }',
        '}',
      ].join('\n'),
    );
    expect(out).not.toMatch(/inject\(Fx\w+\)\./);
  });

  it('does not mention services when only the module is removed', async () => {
    const out = await run(
      [
        "import { ToastModule } from 'primeng/toast';",
        "import { ConfirmDialogModule } from 'primeng/confirmdialog';",
        "import { DynamicDialogModule } from 'primeng/dynamicdialog';",
        "@Component({ imports: [ToastModule, ConfirmDialogModule, DynamicDialogModule], template: '' })",
        'export class G {}',
      ].join('\n'),
    );
    expect(out).toContain('`ToastModule` removed from imports');
    expect(out).toContain('remove `<p-toast>` from the template');
    expect(out).toContain('`ConfirmDialogModule` removed from imports');
    expect(out).toContain('`DynamicDialogModule` removed from imports');
    expect(out).not.toMatch(/MessageService|ConfirmationService|DialogService/);
  });

  it('flags DynamicDialogRef members FxDialogRef lacks', async () => {
    const out = await run(
      [
        "import { DynamicDialogRef } from 'primeng/dynamicdialog';",
        'export class H {',
        '  constructor(private readonly ref: DynamicDialogRef) {}',
        '  go() {',
        '    this.ref.onClose.subscribe((r) => r);',
        '    this.ref.onDragStart.subscribe();',
        '    this.ref.close(1);',
        '  }',
        '}',
      ].join('\n'),
    );
    expect(todosAbove(out, 'this.ref.onClose')[0]).toContain('await ref.closed');
    expect(todosAbove(out, 'this.ref.onDragStart')[0]).toContain('no equivalent');
    expect(out).not.toMatch(/TODO[^\n]*\n\s*this\.ref\.close\(1\)/);
    expect(out).toContain('FxDialogRef');
  });

  it('resolves receivers through assertions, unions and local aliases', async () => {
    const out = await run(
      [
        "import { MessageService } from 'primeng/api';",
        'export class I {',
        '  private readonly maybe: MessageService | undefined = inject(MessageService)!;',
        '  private readonly svc = inject(MessageService);',
        '  constructor(private readonly other?: MessageService | null) {}',
        '  go() {',
        '    (this.svc as MessageService).add({});',
        '    (this.svc satisfies MessageService).addAll([]);',
        '    this.maybe?.clear();',
        '    this.other!.add({});',
        '    const t = this.svc;',
        '    t.add({ x: 1 });',
        '  }',
        '}',
      ].join('\n'),
    );
    for (const code of [
      '(this.svc as MessageService).add',
      '(this.svc satisfies MessageService).addAll',
      'this.maybe?.clear',
      'this.other!.add',
      't.add({ x: 1 })',
    ])
      expect(todosAbove(out, code)[0]).toContain('this.toast.');
  });

  it('flags object providers', async () => {
    const out = await run(
      [
        "import { MessageService } from 'primeng/api';",
        '@Component({',
        '  providers: [{ provide: MessageService, useClass: MessageService }],',
        '})',
        'export class J {}',
      ].join('\n'),
    );
    expect(todosAbove(out, '{ provide: MessageService')[0]).toContain("providedIn: 'root'");
  });
});
