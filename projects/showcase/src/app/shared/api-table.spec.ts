import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ApiRow, SC_DOC } from './index';

describe('ScApi groups', () => {
  const row = (kind: ApiRow['kind'], name: string): ApiRow => ({
    kind,
    name,
    type: 'string',
    description: name,
  });

  const original = globalThis.IntersectionObserver;
  beforeEach(() => {
    // jsdom has no IntersectionObserver.
    globalThis.IntersectionObserver = class {
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });
  afterEach(() => (globalThis.IntersectionObserver = original));

  @Component({
    imports: [SC_DOC],
    template: `<sc-page title="Test"><sc-api [rows]="rows" /></sc-page>`,
  })
  class Host {
    readonly rows = [
      row('css', '--fx-x'),
      row('input', 'a'),
      row('template', 'fxT'),
      row('input', 'b'),
      row('output', '(c)'),
    ];
  }

  it('shows the groups in a fixed order, omits empty ones and lists them in the table of contents', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    await TestBed.inject(Router).navigateByUrl('/?tab=api');
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const titles = [...el.querySelectorAll('sc-api h3')].map((h) => h.textContent?.trim());
    expect(titles).toEqual(['Inputs', 'Outputs', 'Templates', 'CSS variables']);
    const tocLinks = [...el.querySelectorAll('sc-toc a')].map((a) => a.textContent?.trim());
    expect(tocLinks).toEqual(['API', ...titles]);
  });
});
