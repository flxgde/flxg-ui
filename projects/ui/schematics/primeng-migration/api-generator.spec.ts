import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const FIXTURE = `
import { Component, Directive, input, model, output } from '@angular/core';

@Directive({ selector: '[fxTap]' })
class Tap { readonly tapped = output<void>(); readonly delay = input(0, { alias: 'tap-delay' }); }

@Directive()
abstract class Base { readonly disabled = input(false); readonly touched = model(false); }

@Component({
  selector: 'fx-thing, fx-other[attr], fx-thing-alt',
  template: '',
  hostDirectives: [{ directive: Tap, inputs: ['tap-delay: delay2'], outputs: ['tapped'] }],
})
class Thing extends Base {
  readonly value = model<string>('');
  readonly size = input.required<string>({ alias: 'thing-size' });
  readonly closed = output<void>();
  private readonly hidden = 1;
}
`;

const generate = async (source: string) => {
  const dir = mkdtempSync(join(tmpdir(), 'fx-api-'));
  dirs.push(dir);
  const file = join(dir, 'x.ts');
  writeFileSync(file, source);
  // @ts-expect-error untyped build script
  const { collectApi } = await import('../../../../scripts/build-schematic-api.mjs');
  return () => collectApi([file]);
};
const dirs: string[] = [];
afterAll(() => dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const wrap = (body: string) =>
  `import { Component, input } from '@angular/core';\n@Component({ selector: 'fx-a', template: '' })\nclass A { ${body} }`;

describe('schematic API table generator', () => {
  it('fails loudly on forms it cannot read', async () => {
    const bad = [
      'constructor() { this.x = input(0); }',
      '@Input() x = 1;',
      'readonly x = outputFromObservable(o);',
      "readonly x = input(0, { alias: 'a' + 'b' });",
    ];
    for (const body of bad) expect(await generate(wrap(body))).toThrow(/x\.ts:\d+/);
    const twice = wrap('') + '\n' + wrap('').replace('class A', 'class B');
    expect(await generate(twice)).toThrow(/duplicate selector/);
    expect(await generate(wrap('') + '\n' + wrap(''))).toThrow(/duplicate class name/);
  });

  it('reads the alias from the options argument only, not from the default value', async () => {
    const run = await generate(
      wrap("readonly x = input({ alias: 'nope' }); readonly y = input.required({ alias: 'yes' });"),
    );
    expect(run().elements['fx-a'].inputs).toEqual(['x', 'yes']);
  });

  it('reads inputs, models, outputs, aliases, base classes and host directives', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fx-api-'));
    try {
      const file = join(dir, 'thing.ts');
      writeFileSync(file, FIXTURE);
      // @ts-expect-error untyped build script
      const { collectApi } = await import('../../../../scripts/build-schematic-api.mjs');
      const { elements: api, directives } = collectApi([file]);
      expect(Object.keys(api)).toEqual(['fx-thing', 'fx-thing-alt']);
      expect(Object.keys(directives)).toEqual(['attr', 'fxTap']);
      expect(directives['fxTap'].inputs).toEqual(['tap-delay']);
      expect(api['fx-thing']).toEqual({
        inputs: ['delay2', 'disabled', 'thing-size', 'touched', 'value'],
        outputs: ['closed', 'tapped', 'touchedChange', 'valueChange'],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
