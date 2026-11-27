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

const header = (variables: string, content: string) =>
  `<p-table [value]="rows" [columns]="cols" [reorderableColumns]="true"><ng-template pTemplate="header" ${variables}>${content}</ng-template></p-table>`;

describe('primeng-migration: table column reorder', () => {
  it('renames (onColReorder) and explains the new $event when the handler reads it', async () => {
    const out = await html('<p-table [value]="r" (onColReorder)="moved($event.dragIndex)" />');
    expect(out).toContain('(columnReorder)="moved($event.dragIndex)"');
    expect(out).toContain('`{ previousIndex, currentIndex, columns }`');
    const plain = await html('<p-table [value]="r" (onColReorder)="saveOrder()" />');
    expect(plain).toContain('(columnReorder)="saveOrder()"');
    expect(plain).not.toContain('TODO(flxg-migration)');
  });

  it('binds the column field of a loop over the header columns', async () => {
    const control = await html(
      header(
        'let-columns',
        '<tr>@for (col of columns; track col.field) {<th pReorderableColumn [pReorderableColumnDisabled]="col.locked">{{ col.header }}</th>}</tr>',
      ),
    );
    expect(control).toContain(
      '<th [fxReorderableColumn]="col.field" [fxReorderableColumnDisabled]="col.locked">',
    );
    expect(control).not.toContain('TODO(flxg-migration)');
    const legacy = await html(
      header(
        'let-cols',
        '<tr><th *ngFor="let c of cols" pReorderableColumn>{{ c.header }}</th></tr>',
      ),
    );
    expect(legacy).toContain('<th *ngFor="let c of cols" [fxReorderableColumn]="c.field">');
    expect(legacy).not.toContain('TODO(flxg-migration)');
  });

  it('renames and asks for the field when it cannot be derived', async () => {
    const own = await html(
      header(
        'let-columns',
        '<tr>@for (col of cols; track col.field) {<th pReorderableColumn>{{ col.header }}</th>}</tr>',
      ),
    );
    expect(own).toContain('<th fxReorderableColumn>');
    expect(own).toContain('Set the column `field`');
    const shadowed = await html(
      header(
        'let-columns',
        '<tr>@for (columns of groups; track columns) {@for (col of columns; track col) {<th pReorderableColumn>x</th>}}</tr>',
      ),
    );
    expect(shadowed).toContain('<th fxReorderableColumn>');
    expect(shadowed).toContain('Set the column `field`');
    const fixed = await html(header('', '<tr><th pReorderableColumn>Name</th></tr>'));
    expect(fixed).toContain('<th fxReorderableColumn>');
    expect(fixed).toContain('Set the column `field`');
  });
});

describe('primeng-migration: table body context', () => {
  it('maps rowIndex to index, keeps the variable and notes the page offset', async () => {
    const out = await html(
      '<p-table [value]="r"><ng-template pTemplate="body" let-row let-i="rowIndex"><tr><td>{{ i }}</td></tr></ng-template></p-table>',
    );
    expect(out).toContain('let-row let-i="index">');
    expect(out).toContain('{{ i }}');
    expect(out).toContain('within the current page');
  });

  it('leaves other keys and non-table templates alone', async () => {
    const out = await html(
      '<p-table [value]="r"><ng-template #body let-row let-columns="columns" let-open="expanded"><tr></tr></ng-template></p-table>',
    );
    expect(out).toContain('let-columns="columns" let-open="expanded"');
    expect(out).not.toContain('within the current page');
  });
});
