import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function migrate(files: Record<string, string>): Promise<(path: string) => string> {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/', report: false }, tree);
  const second = await runner.runSchematic(
    'primeng-migration',
    { path: '/', report: false },
    first,
  );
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

  it('converts #node of a tree despite its same-named let-node and finds #content of a step panel', async () => {
    const out = await html(
      '<p-tree><ng-template #node let-node>{{ node.label }}</ng-template></p-tree>\n<p-stepper><p-step-panel><ng-template #content let-go="activateCallback">x</ng-template></p-step-panel></p-stepper>',
    );
    expect(out).toContain('<ng-template fxTreeNode let-node>');
    expect(out).toContain('<ng-template fxStepContent let-go="activateCallback">');
    expect(todos(out)).toBe(0);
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

  describe('review fixes', () => {
    it('keeps a referenced #x (expression, *ngTemplateOutlet, component query) and adds a TODO', async () => {
      const a = await html(
        '<p-card><ng-template #footer>f</ng-template></p-card>\n<ng-container *ngTemplateOutlet="footer" />',
      );
      expect(a).toContain('<ng-template #footer>f</ng-template>');
      expect(a).toContain('`#footer` is referenced elsewhere');
      const b = await html(
        '<p-card><ng-template #footer>f</ng-template></p-card>\n<button (click)="open(footer)"></button>',
      );
      expect(b).toContain('<ng-template #footer>');
      const run = await migrate({
        '/c.ts':
          "import { Component, viewChild } from '@angular/core';\n@Component({ selector: 'c', templateUrl: './c.html' })\nexport class C { footer = viewChild('footer'); }\n",
        '/c.html': '<p-card><ng-template #footer>f</ng-template></p-card>',
      });
      expect(run('/c.html')).toContain('<ng-template #footer>f</ng-template>');
      expect(run('/c.html')).toContain('referenced elsewhere');
      expect(await html('<p-card><ng-template #footer>f</ng-template></p-card>')).toContain(
        '<div fxCardFooter>f</div>',
      );
    });

    it('counts the own bindings of a template that declares a same-named let- variable', async () => {
      const out = await html(
        '<p-tree [value]="nodes"><ng-template #node let-n>{{ n.label }}</ng-template></p-tree>\n<ng-template [ngTemplateOutlet]="node" let-node></ng-template>',
      );
      expect(out).toContain('#node');
      expect(out).toContain('`#node` is referenced elsewhere');
    });

    it('does not convert templates with i18n', async () => {
      const out = await html(
        '<p-card><ng-template pTemplate="footer" i18n>f</ng-template></p-card>',
      );
      expect(out).toContain('<ng-template pTemplate="footer" i18n>');
      expect(todos(out)).toBe(1);
    });

    it('does not see the outer host from a nested template, but keeps *ngIf working', async () => {
      const out = await html(
        '<p-table>\n<ng-template pTemplate="body"><ng-template pTemplate="header">x</ng-template></ng-template>\n<ng-template pTemplate="footer" *ngIf="a">y</ng-template>\n<p-card *ngIf="b"><ng-template pTemplate="footer" *ngIf="c">z</ng-template></p-card>\n</p-table>',
      );
      expect(out).toContain('<ng-template fxTableRow><ng-template pTemplate="header">');
      expect(out).toContain('<div fxCardFooter *ngIf="c">z</div>');
      expect(out).toContain('<ng-template pTemplate="footer" *ngIf="a">');
    });

    it('converts only the first of two templates with the same name', async () => {
      const out = await html(
        '<p-card>\n@if (a) {\n<ng-template pTemplate="footer">1</ng-template>\n} @else {\n<ng-template #footer>2</ng-template>\n}\n</p-card>',
      );
      expect(out).toContain('<div fxCardFooter>1</div>');
      expect(out).toContain('<ng-template #footer>2</ng-template>');
      expect(todos(out)).toBe(1);
    });

    it('reports element TODOs only when the attribute is present', async () => {
      const without = await html(
        '<p-checkbox /><p-datepicker /><p-iconfield /><p-columnFilter field="a" />',
      );
      expect(todos(without)).toBe(0);
      const withAttrs = await html(
        '<p-checkbox [binary]="true" /><p-datepicker selectionMode="range" />\n<p-columnFilter field="a"><ng-template pTemplate="filter">x</ng-template></p-columnFilter>',
      );
      expect(todos(withAttrs)).toBe(3);
      const style = await html('<p-dialog [style]="{ width: 1 }" /><p-drawer [style]="s" />');
      expect(todos(style)).toBe(2);
    });

    it('adds TODOs for wrapped templates, pTemplate on other elements and unmapped #names', async () => {
      const out = await html(
        '<p-table>\n<div><ng-template pTemplate="header">a</ng-template></div>\n<div pTemplate="body">b</div>\n<ng-template #summary>s</ng-template>\n<ng-template #local>l</ng-template>\n</p-table>',
      );
      expect(out).toContain('<ng-template pTemplate="header">');
      expect(out).toContain('is not a direct child');
      expect(out).toContain('only works on an `<ng-template>`');
      expect(out).toContain('The template `summary`');
      expect(todos(out)).toBe(3);
    });
  });
});
