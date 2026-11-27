import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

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

describe('schematic API table generator', () => {
  it('reads inputs, models, outputs, aliases, base classes and host directives', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fx-api-'));
    try {
      const file = join(dir, 'thing.ts');
      writeFileSync(file, FIXTURE);
      // @ts-expect-error untyped build script
      const { collectApi } = await import('../../../../scripts/build-schematic-api.mjs');
      const api = collectApi([file]);
      expect(Object.keys(api)).toEqual(['fx-thing', 'fx-thing-alt']);
      expect(api['fx-thing']).toEqual({
        inputs: ['delay2', 'disabled', 'thing-size', 'touched', 'value'],
        outputs: ['closed', 'tapped', 'touchedChange', 'valueChange'],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
