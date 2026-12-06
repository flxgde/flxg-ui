import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { escapeTodo } from './template/todo-comment';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function run(files: Record<string, string>, options: Record<string, unknown> = {}) {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  const first = await runner.runSchematic(
    'primeng-migration',
    { path: '/', report: false, ...options },
    tree,
  );
  const second = await runner.runSchematic(
    'primeng-migration',
    { path: '/', report: false, ...options },
    first,
  );
  for (const path of Object.keys(files)) expect(second.readText(path)).toBe(first.readText(path));
  return (path: string) => first.readText(path);
}

const html = async (template: string) => (await run({ '/t.html': template }))('/t.html');

describe('primeng-migration: templates', () => {
  it('adds a TODO for the removed scrollable input of p-table', async () => {
    expect(await html('<p-table [scrollable]="true" />')).toContain(
      'There is no `scrollable` input',
    );
  });

  it('renames elements including the closing tag and attribute directives', async () => {
    const out = await html('<p-card><p-tag /></p-card>\n<input pInputText pTooltip="x" />');
    expect(out).toBe('<fx-card><fx-tag /></fx-card>\n<input fxInput fxTooltip="x" />');
  });

  it('renames inputs in every binding form and outputs', async () => {
    const out = await html(
      [
        '<p-inplace (onActivate)="a()" />',
        '<p-overlayBadge badgeSize="small" [badgeSize]="s" />',
        '<input pInputText pTooltip="x" [showDelay]="1" showDelay="2" [(pSize)]="s" />',
        '<p-tableCheckbox [value]="r" />',
        '<p-treetable-toggler [rowNode]="n" />',
      ].join('\n'),
    );
    expect(out).toContain('<fx-inplace (activated)="a()" />');
    expect(out).toContain('<fx-overlay-badge size="small" [size]="s" />');
    expect(out).toContain('<fx-table-checkbox [row]="r" />');
    expect(out).toContain('<fx-tree-table-toggler [row]="n" />');
    expect(out).toContain(
      'fxTooltip="x" [tooltipShowDelay]="1" tooltipShowDelay="2" [(fxSize)]="s"',
    );
  });

  it('maps ariaLabel to the aliased input name and styleClass to class', async () => {
    const out = await html(
      '<p-slider ariaLabel="a" [ariaLabel]="b" styleClass="x y" />\n<p-avatar ariaLabel="me" [styleClass]="c" />',
    );
    expect(out).toContain('<fx-slider aria-label="a" [aria-label]="b" class="x y" />');
    expect(out).toContain('<fx-avatar alt="me" [class]="c" />');
    expect(out).not.toContain('attr.');
  });

  it('renames static values, but not bound ones, and only reports unsupported ones', async () => {
    const out = await html(
      '<p-message severity="error" size="small" /><p-tag [severity]="s" severity="help" />',
    );
    expect(out).toContain('<fx-message severity="danger" size="sm" />');
    expect(out).toContain('<!-- TODO(flxg-migration): ');
    expect(out).toContain('<fx-tag [severity]="s" severity="help" />');
  });

  it('respects limitedTo: foreign elements keep their inputs and values', async () => {
    const src =
      '<my-box ariaLabel="a" styleClass="b" severity="error" showDelay="1" (onShow)="x()" />';
    expect(await html(src)).toBe(src);
  });

  it('does not create a second class attribute, a TODO is added instead', async () => {
    const out = await html('<div>\n  <p-card class="a" styleClass="b" />\n</div>');
    expect(out).toContain('<fx-card class="a" styleClass="b" />');
    expect(out).toContain('  <!-- TODO(flxg-migration): `styleClass` was not renamed to `class`');
    expect(out.match(/TODO/g)).toHaveLength(1);
  });

  it('migrates inline templates (backtick and quoted) and keeps escapes valid', async () => {
    const read = await run({
      '/a.ts': [
        '@Component({ template: \'<p-tag severity="error"/>\' })',
        'class A {}',
        '@Component({',
        '  template: `',
        '    <p-card styleClass="a">',
        '      <p-tag severity="help" />',
        '    </p-card>',
        '  `,',
        '})',
        'class B {}',
      ].join('\n'),
    });
    const out = read('/a.ts');
    expect(out).toContain('template: \'<fx-tag severity="danger"/>\'');
    expect(out).toContain('<fx-card class="a">');
    expect(out).toContain('\n      <!-- TODO(flxg-migration): ');
    // The backticks of the TODO text are escaped inside the template literal.
    expect(out).not.toMatch(/[^\\]`[^\n]*-->/);
  });

  it('still migrates an inline template after an earlier run wrote a quoted TODO into it', async () => {
    const run1 = await run({
      '/a.ts': '@Component({ template: `<p-tag severity="help" />` })\nclass A {}\n',
    });
    const first = run1('/a.ts');
    expect(first).toContain('TODO(flxg-migration)');
    const edited = first.replace('<fx-tag', '<p-tag value="x" /><fx-tag');
    const out = (await run({ '/a.ts': edited }))('/a.ts');
    expect(out).toContain('<fx-tag value="x" />');
    expect(out).not.toContain('<p-tag');
  });

  it('keeps CRLF line endings of a template', async () => {
    const out = await html('<p-tag severity="help" />\r\n<p-card></p-card>\r\n');
    expect(out).not.toMatch(/[^\r]\n/);
    expect(out).toMatch(
      /^<!-- TODO\(flxg-migration\): .* -->\r\n<fx-tag severity="help" \/>\r\n<fx-card><\/fx-card>\r\n$/,
    );
  });

  it('migrates elements inside control flow blocks and structural directives', async () => {
    const out = await html('@if (x) {\n  <p-tag *ngIf="y" value="a" />\n}');
    expect(out).toBe('@if (x) {\n  <fx-tag *ngIf="y" value="a" />\n}');
  });

  it('does not rename elements inside i18n messages, a TODO goes above the host', async () => {
    const out = await html(
      '<p-card>\n  <p i18n>Hello <p-tag value="a" severity="error" /> there</p>\n  <p-tag i18n severity="error" />\n</p-card>',
    );
    expect(out).toContain('<p-tag value="a" severity="error" /> there');
    expect(out).toContain('<!-- TODO(flxg-migration): ');
    expect(out).toContain('message id');
    expect(out).toContain('<fx-card>');
    expect(out).toContain('<fx-tag i18n severity="danger" />');
    expect(out.match(/message id/g)).toHaveLength(1);
  });

  it('adds a TODO for inline templates with ${} substitutions', async () => {
    const read = await run({
      '/a.ts': '@Component({ template: `<p-tag value="${x}" />` })\nclass A {}',
    });
    expect(read('/a.ts')).toContain('// TODO(flxg-migration): ');
    expect(read('/a.ts')).toContain('<p-tag');
  });

  it('adds a TODO for templates with syntax errors (file and inline)', async () => {
    const read = await run({
      '/a.html': '<p-tag severity="error">\n<div></span>',
      '/b.ts': '@Component({ template: \'<p-tag severity="error"></div>\' })\nclass B {}',
      '/c.html': '<div></span>',
    });
    expect(read('/a.html')).toMatch(/^<!-- TODO\(flxg-migration\): .*syntax error/);
    expect(read('/a.html')).toContain('<p-tag severity="error">');
    expect(read('/b.ts')).toMatch(/\/\/ TODO\(flxg-migration\): .*syntax error/);
    expect(read('/c.html')).toBe('<div></span>');
  });

  it('adds a TODO above templateUrl outside of path or not ending in .html', async () => {
    const read = await run(
      {
        '/app/a.ts': "@Component({ templateUrl: '../other/a.html' })\nclass A {}",
        '/app/b.ts': "@Component({ templateUrl: './b.html' })\nclass B {}",
        '/app/b.html': '<p-tag />',
        '/app/c.ts': "@Component({ templateUrl: './c.tpl' })\nclass C {}",
      },
      { path: '/app' },
    );
    expect(read('/app/a.ts')).toContain('// TODO(flxg-migration): ');
    expect(read('/app/c.ts')).toContain('// TODO(flxg-migration): ');
    expect(read('/app/b.ts')).not.toContain('TODO');
    expect(read('/app/b.html')).toBe('<fx-tag />');
  });

  it('renames bound string literals like static values, other expressions stay', async () => {
    const out = await html(
      `<p-message [severity]="'error'" [size]='"small"' /><p-message [severity]="a ? 'error' : 'info'" />`,
    );
    expect(out).toContain(`<fx-message [severity]="'danger'" [size]='"sm"' />`);
    expect(out).toContain(`[severity]="a ? 'error' : 'info'"`);
  });

  it('adds a TODO instead of skipping values with HTML entities', async () => {
    const out = await html('<p-message severity="&#101;rror" />');
    expect(out).toContain('severity="&#101;rror"');
    expect(out).toContain('<!-- TODO(flxg-migration): ');
    expect(out).toContain('<fx-message');
  });

  it('migrates a single file when path points to a file', async () => {
    const read = await run({ '/a.html': '<p-tag />', '/b.html': '<p-tag />' }, { path: '/a.html' });
    expect(read('/a.html')).toBe('<fx-tag />');
    expect(read('/b.html')).toBe('<p-tag />');
  });

  it('skips node_modules anywhere, dist and .angular only at the root', async () => {
    const read = await run({
      '/node_modules/x/a.html': '<p-tag />',
      '/libs/node_modules/a.html': '<p-tag />',
      '/dist/a.html': '<p-tag />',
      '/.angular/a.html': '<p-tag />',
      '/libs/dist/a.html': '<p-tag />',
    });
    expect(read('/node_modules/x/a.html')).toBe('<p-tag />');
    expect(read('/libs/node_modules/a.html')).toBe('<p-tag />');
    expect(read('/dist/a.html')).toBe('<p-tag />');
    expect(read('/.angular/a.html')).toBe('<p-tag />');
    expect(read('/libs/dist/a.html')).toBe('<fx-tag />');
  });
});

describe('escapeTodo', () => {
  it('never leaves -- in an HTML comment, also for three dashes', () => {
    expect(escapeTodo('a --->b', { quote: 'file' })).not.toContain('--');
  });
});
