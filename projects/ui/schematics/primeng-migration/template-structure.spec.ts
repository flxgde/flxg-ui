import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function migrate(files: Record<string, string>): Promise<(path: string) => string> {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/' }, tree);
  const second = await runner.runSchematic('primeng-migration', { path: '/' }, first);
  for (const path of Object.keys(files)) expect(second.readText(path)).toBe(first.readText(path));
  return (path) => first.readText(path);
}

const html = async (template: string) => (await migrate({ '/t.html': template }))('/t.html');
const todos = (text: string) => text.match(/<!-- TODO\(flxg-migration\)/g)?.length ?? 0;

describe('primeng-migration: templates, structure', () => {
  it('turns a container template (card footer) into a div with the directive', async () => {
    const out = await html(
      '<p-card>\n  <ng-template pTemplate="footer">\n    x\n  </ng-template>\n</p-card>',
    );
    expect(out).toBe('<fx-card>\n  <div fxCardFooter>\n    x\n  </div>\n</fx-card>');
  });

  it('keeps ng-template for directive templates and keeps let- variables (table)', async () => {
    const out = await html(
      '<p-table>\n  <ng-template pTemplate="header"><tr></tr></ng-template>\n  <ng-template pTemplate="body" let-row><tr>{{ row }}</tr></ng-template>\n</p-table>',
    );
    expect(out).toContain('<ng-template fxTableHeader>');
    expect(out).toContain('<ng-template fxTableRow let-row>');
    expect(out).not.toContain('pTemplate');
  });

  it('converts #name templates and nested hosts use the nearest host', async () => {
    const out = await html(
      '<p-timeline><ng-template #content let-e>{{ e }}</ng-template><ng-template #other></ng-template></p-timeline>',
    );
    expect(out).toContain('<ng-template fxTimelineContent let-e>');
    expect(out).toContain('<ng-template #other>');
    expect(await html('<my-box><ng-template pTemplate="header"></ng-template></my-box>')).toBe(
      '<my-box><ng-template pTemplate="header"></ng-template></my-box>',
    );
  });

  it('adds a TODO for unknown templates and for container templates with variables', async () => {
    const out = await html(
      '<p-table><ng-template pTemplate="summary">x</ng-template></p-table>\n<p-card><ng-template pTemplate="footer" let-x>y</ng-template></p-card>',
    );
    expect(todos(out)).toBe(2);
    expect(out).toContain('<ng-template pTemplate="summary">');
    expect(out).toContain('<ng-template pTemplate="footer" let-x>');
  });

  it('puts the element TODO above elements without replacement and keeps styleClass mapping', async () => {
    const out = await html(
      '<div>\n  <p-toast />\n  <p-button label="a" styleClass="w-full" (onClick)="b()" />\n  <p-radiobutton value="a" />\n</div>',
    );
    expect(out).toContain('  <!-- TODO(flxg-migration): Remove the element; show toasts');
    expect(out).toContain('<p-button label="a" class="w-full" (onClick)="b()" />');
    expect(out).toContain('<fx-radio value="a" />');
    expect(todos(out)).toBe(3);
  });

  it('adds the wrapping TODO for p-blockui and does not touch i18n children', async () => {
    const out = await html(
      '<p-blockui [target]="panel" [blocked]="b" />\n<p i18n>Hi <p-card><ng-template pTemplate="footer">x</ng-template></p-card></p>',
    );
    expect(out).toContain('Wrap the former `[target]`');
    expect(out).toContain('<p-card><ng-template pTemplate="footer">x</ng-template></p-card>');
    expect(out).toContain('Elements inside this i18n message');
  });

  it('migrates templates in inline templates as well', async () => {
    const run = await migrate({
      '/a.ts':
        "import { Component } from '@angular/core';\n@Component({\n  selector: 'a',\n  template: `\n    <p-card>\n      <ng-template pTemplate=\"footer\">x</ng-template>\n    </p-card>\n  `,\n})\nexport class A {}\n",
    });
    expect(run('/a.ts')).toContain('<div fxCardFooter>x</div>');
  });
});
