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

const logs: string[] = [];

async function migrate(
  files: Record<string, string>,
  options: object = { path: '/' },
): Promise<Map<string, string>> {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);
  const runner = new SchematicTestRunner('@flxgde/ui', collection);
  logs.length = 0;
  runner.logger.subscribe((entry) => logs.push(entry.message));
  const result = await runner.runSchematic(
    'primeng-migration',
    { report: false, ...options },
    tree,
  );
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
    expect(config).toContain("import { provideFxUi } from '@flxgde/ui';");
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
    expect(config).toContain(
      'TODO(flxg-migration): The PrimeNG theme preset `@primeuix/themes/aura` is no longer used',
    );
    expect(config).not.toContain("import Aura from '@primeuix/themes/aura'");
  });

  it('merges into an existing @flxgde/ui import', async () => {
    const config = `import { providePrimeNG } from 'primeng/config';\nimport { FxTag } from '@flxgde/ui';\nexport const p = [providePrimeNG({})];\n`;
    const out = await migrate({ '/a.ts': config });
    expect(out.get('/a.ts')).toBe(
      "import { FxTag, provideFxUi } from '@flxgde/ui';\nexport const p = [provideFxUi()];\n",
    );
  });

  it('adds the theme import to the global stylesheet once', async () => {
    const out = await migrate(base());
    const styles = out.get('/src/styles.css')!;
    expect(styles.match(/@flxgde\/ui\/theme\.css/g)).toHaveLength(1);
    expect(styles.indexOf("@import 'tailwindcss'")).toBeLessThan(styles.indexOf('theme.css'));
    expect(styles).toContain("@source '../node_modules/@flxgde/ui';");
    expect(styles).toContain('themes/relief.css');
  });

  it('supports scss entries and skips node_modules styles', async () => {
    const out = await migrate({
      '/angular.json': WORKSPACE(['node_modules/primeicons/primeicons.css', 'src/app.scss']),
      '/src/app.scss': '@use "x";\nbody { margin: 0; }\n',
      '/src/a.ts': BUTTON,
    });
    expect(out.get('/src/app.scss')).toMatch(/^@use "x";\n@import '@flxgde\/ui\/theme\.css';/);
  });

  it.each([
    [
      'a leading comment and a blank line',
      "// Global styles\n\n@use 'sass:math';\nbody { margin: 0; }\n",
      "@use 'sass:math';\n",
    ],
    [
      '@forward and a block comment',
      "/* x\n   y */\n@forward 'a';\n@use 'b';\n.c { d: e }\n",
      "@use 'b';\n",
    ],
    [
      'a ; and ( inside a string',
      "@use 'a;(b';\n@use 'c'; // note\nbody {}\n",
      "@use 'c'; // note\n",
    ],
  ])('puts the import after @use / @forward behind %s', async (_name, scss, lastRule) => {
    const out = await migrate({
      '/angular.json': WORKSPACE(['src/app.scss']),
      '/src/app.scss': scss,
      '/src/a.ts': BUTTON,
    });
    const text = out.get('/src/app.scss')!;
    expect(text.indexOf('@flxgde/ui/theme.css')).toBeGreaterThanOrEqual(
      text.indexOf(lastRule) + lastRule.length,
    );
    expect(text.indexOf('@import')).toBeGreaterThan(text.indexOf(lastRule));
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

  it('keeps a theme preset import that is still used elsewhere', async () => {
    const config = CONFIG + 'export const preset = Aura;\n';
    const out = await migrate({ '/a.ts': config });
    expect(out.get('/a.ts')).toContain("import Aura from '@primeuix/themes/aura';");
    expect(out.get('/a.ts')).not.toContain('is no longer used');
  });

  describe('review fixes', () => {
    const twice = async (files: Record<string, string>, options?: object) => {
      const once = await migrate(files, options);
      expect(await migrate(Object.fromEntries(once), options)).toEqual(once);
      return once;
    };

    it('drops providePrimeNG next to an existing provideFxUi', async () => {
      const src = `import { providePrimeNG } from 'primeng/config';\nimport { provideFxUi } from '@flxgde/ui';\nexport const p = [\n  providePrimeNG({}),\n  provideFxUi(),\n];\n`;
      const out = await twice({ '/a.ts': src });
      const text = out.get('/a.ts')!;
      expect(text).not.toContain('primeng');
      expect(text).toContain('export const p = [\n  provideFxUi(),\n];');
    });

    it('counts the whole workspace, not only the migrated path', async () => {
      const out = await twice(
        {
          ...base({ '/src/other/x.ts': "import { Foo } from 'primeng/unknown';\n" }),
        },
        { path: '/src/app' },
      );
      expect(out.get('/src/app/app.config.ts')).toContain("from 'primeng/config'");
    });

    it.each([
      ["export { Foo } from 'primeng/unknown';\n"],
      ["export * from 'primeng/unknown';\n"],
      ["export const load = () => import('primeng/unknown');\n"],
    ])('keeps providePrimeNG while %s remains', async (extra) => {
      const out = await migrate(base({ '/src/app/x.ts': extra }));
      expect(out.get('/src/app/app.config.ts')).toContain("from 'primeng/config'");
    });

    it('keeps the import and adds a TODO for a non-call reference', async () => {
      const src = `import { providePrimeNG } from 'primeng/config';\nconst f = providePrimeNG;\nexport const p = [providePrimeNG({})];\n`;
      const out = await twice({ '/a.ts': src });
      const text = out.get('/a.ts')!;
      expect(text).toContain("import { providePrimeNG } from 'primeng/config';");
      expect(text).toContain('const f = providePrimeNG;');
      expect(text).toContain('TODO(flxg-migration)');
      expect(text).toContain('[provideFxUi()]');
    });

    it('inserts the missing semicolon after @import tailwindcss', async () => {
      const out = await twice({
        ...base({ '/src/a.ts': BUTTON }),
        '/src/styles.css': "@import 'tailwindcss'\nbody {}\n",
      });
      expect(out.get('/src/styles.css')).toMatch(
        /^@import 'tailwindcss';\n@import '@flxgde\/ui\/theme\.css';/,
      );
    });

    it('warns when only .sass / .less global stylesheets exist', async () => {
      const out = await migrate({
        '/angular.json': WORKSPACE(['src/styles.sass']),
        '/src/styles.sass': 'body\n  margin: 0\n',
        '/src/a.ts': BUTTON,
      });
      expect(out.get('/src/styles.sass')).toBe('body\n  margin: 0\n');
      expect(logs.join('\n')).toContain('only .sass/.less global stylesheets found');
      expect(logs.join('\n')).not.toContain('no global stylesheet');
    });

    it('merges two providePrimeNG calls in one array', async () => {
      const src = `import { providePrimeNG } from 'primeng/config';\nexport const p = [providePrimeNG({ a: 1 }), providePrimeNG({ b: 2 })];\n`;
      const out = await twice({ '/a.ts': src });
      const text = out.get('/a.ts')!;
      expect(text).toContain('export const p = [provideFxUi()];');
      expect(text).not.toContain('primeng/config');
    });

    it('does not rewrite providePrimeNG outside a providers array', async () => {
      const src = `import { providePrimeNG } from 'primeng/config';\nexport const p = [importProvidersFrom(providePrimeNG({}))];\n`;
      const out = await twice({ '/a.ts': src });
      const text = out.get('/a.ts')!;
      expect(text).toContain('importProvidersFrom(providePrimeNG({}))');
      expect(text).toContain("from 'primeng/config'");
      expect(text).not.toContain('provideFxUi()];');
      expect(text).toContain('Add `provideFxUi()` (from `@flxgde/ui`) to the providers by hand');
    });

    it('adds the theme import when only a template uses PrimeNG', async () => {
      const out = await migrate({
        '/angular.json': WORKSPACE(['src/styles.css']),
        '/src/styles.css': 'body {}\n',
        '/src/a.html': '<p-card>x</p-card>\n',
      });
      expect(out.get('/src/styles.css')).toContain('@flxgde/ui/theme.css');
    });
  });
});
