import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SC_DOC } from './index';

describe('ScPage table of contents', () => {
  beforeAll(() => {
    // jsdom has no IntersectionObserver.
    globalThis.IntersectionObserver ??= class {
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });

  it('links the demos of the active tab in page order', async () => {
    @Component({
      imports: [SC_DOC],
      template: `
        <sc-page title="Test">
          <sc-demo title="First steps">x</sc-demo>
          <sc-demo title="Pro trick">x</sc-demo>
          <sc-api [rows]="[]" />
        </sc-page>
      `,
    })
    class Host {}
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const links = [...fixture.nativeElement.querySelectorAll('sc-toc a')].map((a) =>
      (a as HTMLAnchorElement).getAttribute('href'),
    );
    expect(links).toEqual(['/#first-steps', '/#pro-trick']);
  });

  describe('tabs', () => {
    @Component({
      imports: [SC_DOC],
      template: `
        <sc-page title="Test">
          <sc-demo title="First steps">x</sc-demo>
          <sc-api [rows]="[]" />
        </sc-page>
      `,
    })
    class TabsHost {}

    async function render(url: string) {
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      await TestBed.inject(Router).navigateByUrl(url);
      const fixture = TestBed.createComponent(TabsHost);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const shown = (selector: string) =>
        getComputedStyle(el.querySelector(selector)!).display !== 'none';
      return { fixture, el, demoShown: () => shown('sc-demo'), apiShown: () => shown('sc-api') };
    }

    it('switches between examples and API with the page tabs', async () => {
      const page = await render('/');
      expect([page.demoShown(), page.apiShown()]).toEqual([true, false]);

      const apiTab = [...page.el.querySelectorAll('a')].find(
        (a) => a.textContent?.trim() === 'API',
      );
      expect(apiTab).toBeDefined();
      apiTab!.click();
      await page.fixture.whenStable();
      expect([page.demoShown(), page.apiShown()]).toEqual([false, true]);
    });

    it('opens the API tab directly with ?tab=api', async () => {
      const page = await render('/?tab=api');
      expect([page.demoShown(), page.apiShown()]).toEqual([false, true]);
    });
  });
});

describe('ScPage import line', () => {
  it('shows the bundle import and reveals all symbols on click', async () => {
    @Component({
      imports: [SC_DOC],
      template: `<sc-page title="T" importPath="@flxgde/ui/x" bundle="FX_X" symbols="FX_X, FxX, FxY"
        >x</sc-page
      >`,
    })
    class Host {}
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('header')!.textContent).toContain(
      "import { FX_X } from '@flxgde/ui/x'",
    );
    expect(el.querySelector('header')!.textContent).not.toContain('FxY');

    el.querySelector<HTMLButtonElement>('header fx-inplace button')!.click();
    await fixture.whenStable();
    expect(el.querySelector('header')!.textContent).toContain('FX_X, FxX, FxY');
  });

  it('uses the first entry of a multi-entry importPath for the bundle line', async () => {
    @Component({
      imports: [SC_DOC],
      template: `<sc-page
        title="T"
        importPath="@flxgde/ui/a · @flxgde/ui/b"
        bundle="FX_A"
        symbols="FX_A, FxB"
        >x</sc-page
      >`,
    })
    class Host {}
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header').textContent).toContain(
      "import { FX_A } from '@flxgde/ui/a';",
    );
  });

  it('renders one import line per entry point of a multi-entry page', async () => {
    @Component({
      imports: [SC_DOC],
      template: `<sc-page
        title="T"
        importPath="@flxgde/ui/a · @flxgde/ui/b"
        symbols="FxA, FxA2 · FxB"
        >x</sc-page
      >`,
    })
    class Host {}
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const lines = [...fixture.nativeElement.querySelectorAll('header code')].map((c) =>
      (c as HTMLElement).textContent!.trim(),
    );
    expect(lines).toEqual([
      "import { FxA, FxA2 } from '@flxgde/ui/a';",
      "import { FxB } from '@flxgde/ui/b';",
    ]);
  });
});
