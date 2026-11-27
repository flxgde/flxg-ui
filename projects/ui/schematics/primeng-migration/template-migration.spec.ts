import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function run(files: Record<string, string>) {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const first = await runner.runSchematic('primeng-migration', { path: '/' }, tree);
  const second = await runner.runSchematic('primeng-migration', { path: '/' }, first);
  for (const path of Object.keys(files)) expect(second.readText(path)).toBe(first.readText(path));
  return (path: string) => first.readText(path);
}

const html = async (template: string) => (await run({ '/t.html': template }))('/t.html');

describe('primeng-migration: templates', () => {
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
      ].join('\n'),
    );
    expect(out).toContain('<fx-inplace (activated)="a()" />');
    expect(out).toContain('<fx-overlay-badge size="small" [size]="s" />');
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
});
