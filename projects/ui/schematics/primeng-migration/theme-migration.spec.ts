import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const collection = resolve(__dirname, '../../../../tmp/schematics/collection.json');

const CONFIG = `import { ApplicationConfig } from '@angular/core';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';

export const appConfig: ApplicationConfig = {
  providers: [providePrimeNG({ theme: { preset: Aura } })],
};
`;
const BUTTON = `import { ButtonModule } from 'primeng/button';\nexport const x = ButtonModule;\n`;
const WORKSPACE = (styles: string[]): string =>
  JSON.stringify({
    version: 1,
    projects: {
      app: {
        root: '',
        sourceRoot: 'src',
        architect: { build: { builder: '@angular/build:application', options: { styles } } },
      },
    },
  });

async function migrate(
  files: Record<string, string>,
  options: object = { path: '/' },
): Promise<Map<string, string>> {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxg/ui', collection);
  const result = await runner.runSchematic('primeng-migration', options, tree);
  return new Map(result.files.map((path) => [path, result.readText(path)]));
}

const base = (extra: Record<string, string> = {}): Record<string, string> => ({
  '/angular.json': WORKSPACE(['src/styles.css']),
  '/src/styles.css': "@import 'tailwindcss';\n\nbody {\n  margin: 0;\n}\n",
  '/src/app/app.config.ts': CONFIG,
  ...extra,
});

describe('primeng-migration: theme and providers', () => {
  it('keeps providePrimeNG next to provideFxUi while PrimeNG imports remain', async () => {
    const out = await migrate(
      base({ '/src/app/x.ts': "import { Foo } from 'primeng/unknown';\n" }),
    );
    const config = out.get('/src/app/app.config.ts')!;
    expect(config).toContain("import { provideFxUi } from '@flxg/ui';");
    expect(config).toContain('providePrimeNG({ theme: { preset: Aura } }), provideFxUi()');
    expect(config).toContain("import { providePrimeNG } from 'primeng/config';");
    expect(config).toContain('TODO(flxg-migration): Remove `providePrimeNG`');
  });

  it('replaces providePrimeNG when no PrimeNG import is left', async () => {
    const out = await migrate(base({ '/src/app/x.ts': BUTTON }));
    const config = out.get('/src/app/app.config.ts')!;
    expect(config).toContain('providers: [provideFxUi()]');
    expect(config).not.toMatch(/^\s*providers:.*providePrimeNG/m);
    expect(config).not.toContain('primeng/config');
    expect(config).toContain('`providePrimeNG({ theme })` became `provideFxUi()`');
    expect(config).toContain('TODO(flxg-migration): The PrimeNG theme preset is no longer used');
  });

  it('merges into an existing @flxg/ui import', async () => {
    const config = `import { providePrimeNG } from 'primeng/config';\nimport { FxTag } from '@flxg/ui';\nexport const p = [providePrimeNG({})];\n`;
    const out = await migrate({ '/a.ts': config });
    expect(out.get('/a.ts')).toBe(
      "import { FxTag, provideFxUi } from '@flxg/ui';\nexport const p = [provideFxUi()];\n",
    );
  });

  it('adds the theme import to the global stylesheet once', async () => {
    const out = await migrate(base());
    const styles = out.get('/src/styles.css')!;
    expect(styles.match(/@flxg\/ui\/theme\.css/g)).toHaveLength(1);
    expect(styles.indexOf("@import 'tailwindcss'")).toBeLessThan(styles.indexOf('theme.css'));
    expect(styles).toContain("@source '../node_modules/@flxg/ui';");
    expect(styles).toContain('themes/relief.css');
  });

  it('supports scss entries and skips node_modules styles', async () => {
    const out = await migrate({
      '/angular.json': WORKSPACE(['node_modules/primeicons/primeicons.css', 'src/app.scss']),
      '/src/app.scss': '@use "x";\nbody { margin: 0; }\n',
      '/src/a.ts': BUTTON,
    });
    expect(out.get('/src/app.scss')).toMatch(/^@use "x";\n@import '@flxg\/ui\/theme\.css';/);
  });

  it('is idempotent', async () => {
    const files = base({ '/src/app/x.ts': BUTTON });
    const once = await migrate(files);
    const twice = await migrate(Object.fromEntries(once));
    expect(twice).toEqual(once);
    const kept = await migrate(
      base({ '/src/app/x.ts': "import { Foo } from 'primeng/unknown';\n" }),
    );
    expect(await migrate(Object.fromEntries(kept))).toEqual(kept);
  });

  it('leaves the stylesheet alone without angular.json', async () => {
    const out = await migrate({ '/styles.css': 'body {}\n', '/a.ts': BUTTON });
    expect(out.get('/styles.css')).toBe('body {}\n');
  });
});
