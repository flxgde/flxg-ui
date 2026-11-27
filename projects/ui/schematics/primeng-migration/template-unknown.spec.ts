import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function html(template: string): Promise<string> {
  const tree = new HostTree();
  tree.create('/t.html', template);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const options = { path: '/', report: false };
  const first = await runner.runSchematic('primeng-migration', options, tree);
  const second = await runner.runSchematic('primeng-migration', options, first);
  expect(second.readText('/t.html')).toBe(first.readText('/t.html'));
  return first.readText('/t.html');
}
const todos = (text: string) => text.match(/<!-- TODO\(flxg-migration\)/g)?.length ?? 0;

describe('primeng-migration: unknown inputs and outputs', () => {
  it('adds a TODO for an input the target does not have and keeps the binding', async () => {
    const out = await html('<p-tag value="x" [showMenu]="true" />');
    expect(out).toContain(
      '`[showMenu]` has no @flxg/ui equivalent on `<fx-tag>` – remove it or check docs/MIGRATION.md',
    );
    expect(out).toContain('<fx-tag value="x" [showMenu]="true" />');
  });

  it('lists several unknown bindings in one TODO', async () => {
    const out = await html('<p-tag value="x" foo="1" [bar]="b" (onBaz)="c()" />');
    expect(todos(out)).toBe(1);
    expect(out).toContain('`foo`, `[bar]` and `(onBaz)` have no @flxg/ui equivalent');
  });

  it('knows inputs, aliases, model outputs, native attributes and forms directives', async () => {
    const out = await html(
      [
        '<p-slider [(ngModel)]="v" name="s" ariaLabel="Volume" (onSlideEnd)="a()" [(value)]="w" (valueChange)="b()" />',
        '<p-tag value="x" class="a" id="t" [attr.data-x]="1" [class.on]="on" [style.width.px]="3" aria-hidden="true" data-id="1" role="note" (click)="c()" (keydown.enter)="c()" [ngClass]="k" />',
        '<p-select formControlName="f" [formField]="x" (ngModelChange)="d()" />',
      ].join('\n'),
    );
    expect(todos(out)).toBe(0);
  });

  it('does not check plain elements, unmapped PrimeNG elements or TODO rows', async () => {
    const out = await html(
      '<div [foo]="1"></div>\n<p-unknown [foo]="1" />\n<p-table [scrollable]="true" />',
    );
    expect(out).not.toContain('no @flxg/ui equivalent');
    expect(todos(out)).toBe(1);
  });

  it('does not report inside i18n messages', async () => {
    const out = await html('<p i18n>Hi <p-tag [foo]="1" /></p>');
    expect(out).not.toContain('no @flxg/ui equivalent');
  });
});
