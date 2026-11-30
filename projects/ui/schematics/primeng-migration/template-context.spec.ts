import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

/** Runs the migration twice and checks that the second run changes nothing (idempotency). */
async function html(template: string): Promise<string> {
  const tree = new HostTree();
  tree.create('/t.html', template);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  const options = { path: '/', report: false };
  const first = await runner.runSchematic('primeng-migration', options, tree);
  const second = await runner.runSchematic('primeng-migration', options, first);
  expect(second.readText('/t.html')).toBe(first.readText('/t.html'));
  return first.readText('/t.html');
}

const body = (variables: string, content: string) =>
  `<p-treetable [value]="nodes"><ng-template pTemplate="body" ${variables}>${content}</ng-template></p-treetable>`;

describe('primeng-migration: (onChange) of the select family', () => {
  it('renames the output and explains the new $event when the handler reads it', async () => {
    const out = await html('<p-select [options]="o" (onChange)="pick($event.value)" />');
    expect(out).toContain('(valueChange)="pick($event.value)"');
    expect(out).toContain('replace `$event.value` by `$event`');
  });

  it('renames without a TODO when the handler ignores the event', async () => {
    const out = await html(
      '<p-multiselect [options]="o" (onChange)="reload()" />\n<p-selectbutton [options]="o" (onChange)="reload()" />\n<p-listbox [options]="o" (onChange)="reload()" />\n<p-toggleswitch (onChange)="reload()" />',
    );
    expect(out).not.toContain('onChange');
    expect(out.match(/\(valueChange\)="reload\(\)"/g)).toHaveLength(4);
    expect(out).not.toContain('TODO(flxg-migration)');
  });

  it('treats checkbox and toggleswitch ($event.checked) and the datepicker (onSelect)', async () => {
    const out = await html(
      '<p-checkbox (onChange)="on($event.checked)" />\n<p-datepicker (onSelect)="day($event)" />',
    );
    expect(out).toContain('(valueChange)="on($event.checked)"');
    expect(out).toContain('(valueChange)="day($event)"');
    expect(out).toContain('not `{ originalEvent, checked }`');
    expect(out).not.toContain('replace `$event.checked`');
    expect(out).toContain('emits the whole value');
    expect(out).toContain('also fires on programmatic writes');
  });
});

describe('primeng-migration: slider (onChange)', () => {
  it('renames to valueChange and explains the payload', async () => {
    const out = await html('<p-slider (onChange)="set($event.value)" />');
    expect(out).toContain('(valueChange)="set($event.value)"');
    expect(out).toContain('`{ event, value }`');
  });
});

describe('primeng-migration: tree table row context', () => {
  it('renames let-rowNode and rowData and their uses', async () => {
    const out = await html(
      body(
        'let-rowNode let-rowData="rowData"',
        '<tr><td><p-treetable-toggler [rowNode]="rowNode" />{{ rowData.name }} {{ rowNode.node.label }}</td></tr>',
      ),
    );
    expect(out).toContain('fxTreeTableRow let-row let-node="node">');
    expect(out).toContain('[row]="row"');
    expect(out).toContain('{{ node.data.name }} {{ row.node.label }}');
    expect(out).not.toContain('TODO(flxg-migration)');
  });

  it('reuses an existing node variable and respects shadowing by nested scopes', async () => {
    const out = await html(
      body(
        'let-rowNode let-node="node" let-rowData="rowData"',
        '<tr [class]="{ rowData }">{{ rowData.a }}<ng-template let-rowNode>{{ rowNode }}</ng-template>@for (rowNode of rows; track rowNode.id) {{{ rowNode }}}{{ rowNode.node.x }}</tr>',
      ),
    );
    expect(out).toContain('let-row let-node="node">');
    expect(out).toContain('{ rowData: node.data }');
    expect(out).toContain('{{ node.data.a }}');
    expect(out).toContain('<ng-template let-rowNode>{{ rowNode }}</ng-template>');
    expect(out).toContain('@for (rowNode of rows; track rowNode.id) {{{ rowNode }}}');
    expect(out).toContain('{{ row.node.x }}');
  });

  it('adds TODOs for members and context keys without an equivalent', async () => {
    const out = await html(
      body(
        'let-rowNode let-columns="columns" let-i="index"',
        '<tr>{{ rowNode.level }}{{ rowNode.parent }}</tr>',
      ),
    );
    expect(out).toContain('`row.level` is 1-based');
    expect(out).toContain('no `parent`');
    expect(out).toContain('`columns` is not part of');
    expect(out).toContain('`let-i="index"` has no equivalent');
  });

  it('keeps the names and adds a TODO when the target name is already used', async () => {
    const out = await html(body('let-rowNode', '<tr>{{ row }}{{ rowNode.node }}</tr>'));
    expect(out).toContain('let-rowNode');
    expect(out).toContain('`rowNode` was not renamed to `row`');
  });

  it('renames a two-way bound variable once', async () => {
    const out = await html(
      body(
        'let-rowNode let-rowData="rowData"',
        '<tr><td><input [(ngModel)]="rowData.name" /></td></tr>',
      ),
    );
    expect(out).toContain('[(ngModel)]="node.data.name"');
  });

  it('keeps the names when the target is declared in a nested scope', async () => {
    const a = await html(
      body(
        'let-rowNode let-rowData="rowData"',
        '<tr>@for (node of rowData.items; track node) {{{ node.x }} {{ rowData.name }}}</tr>',
      ),
    );
    expect(a).toContain('{{ rowData.name }}');
    expect(a).toContain('was not replaced by `node.data`');
    const b = await html(
      body(
        'let-rowNode let-rowData="rowData"',
        '<tr><td *ngFor="let node of rowData.items">{{ node.x }} {{ rowData.name }}</td></tr>',
      ),
    );
    expect(b).toContain('{{ rowData.name }}');
    expect(b).toContain('was not replaced by `node.data`');
    const c = await html(
      body('let-rowNode', '<tr>@for (row of rows; track row) {{{ rowNode.node.label }}}</tr>'),
    );
    expect(c).toContain('{{ rowNode.node.label }}');
    expect(c).toContain('`rowNode` was not renamed to `row`');
  });

  it('finds members behind ?. and [] and treats the implicit variable like rowNode', async () => {
    const out = await html(
      body('let-r', "<tr>{{ r?.level }}{{ r['parent'] }}{{ r.node.label }}</tr>"),
    );
    expect(out).toContain('fxTreeTableRow let-row>');
    expect(out).toContain('{{ row.node.label }}');
    expect(out).toContain('`row.level` is 1-based');
    expect(out).toContain('no `parent`');
  });

  it('adds a TODO for a <tr> with ttRow / ttSelectableRow', async () => {
    const out = await html(
      body('let-rowNode', '<tr [ttRow]="rowNode" [ttSelectableRow]="rowNode"><td>x</td></tr>'),
    );
    expect(out).toContain('Remove the `<tr>`');
  });
});
