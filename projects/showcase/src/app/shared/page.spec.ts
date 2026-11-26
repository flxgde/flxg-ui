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
        el.querySelector<HTMLElement>(selector)!.style.display !== 'none';
      return {
        demo: shown('sc-demo'),
        api: shown('sc-api'),
        toc: el.querySelectorAll('sc-toc a').length,
      };
    }

    it('shows the examples by default', async () => {
      expect(await render('/')).toEqual({ demo: true, api: false, toc: 0 });
    });

    it('opens the API tab with ?tab=api and hides the demos', async () => {
      expect(await render('/?tab=api')).toEqual({ demo: false, api: true, toc: 0 });
    });
  });
});
