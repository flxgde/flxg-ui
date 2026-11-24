import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SC_DOC } from './index';

describe('ScPage table of contents', () => {
  beforeAll(() => {
    // jsdom has no IntersectionObserver.
    globalThis.IntersectionObserver ??= class {
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });

  it('links all demos and API tables in page order', async () => {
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
    expect(links).toEqual(['/#first-steps', '/#pro-trick', '/#api']);
  });
});
