import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScDemo } from './demo';

describe('ScDemo', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads the example file on demand and shows it instead of the preview', async () => {
    const fetchMock = vi.fn(async () => new Response('const a = 1;'));
    vi.stubGlobal('fetch', fetchMock);

    @Component({
      imports: [ScDemo],
      template: `<sc-demo title="Demo" example="x/y"><i>live</i></sc-demo>`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const tabs = () => [...el.querySelectorAll<HTMLButtonElement>('[role=tab]')];
    const preview = () => el.querySelector('i')!.closest<HTMLElement>('[hidden], div')!;

    expect(tabs().map((t) => t.textContent?.trim())).toEqual(['Preview', 'TS']);
    expect(preview().hidden).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    tabs()[1].click();
    await fixture.whenStable();
    expect(preview().hidden).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('examples/x/examples/y.example.ts');
    await vi.waitFor(() => expect(el.querySelector('sc-code-block .shiki')).not.toBeNull(), {
      timeout: 5000,
    });
    expect(el.querySelector('sc-code-block')!.textContent).toContain('const a = 1;');
  });

  it('shows hand-written snippets of demos without an example file', async () => {
    @Component({
      imports: [ScDemo],
      template: `<sc-demo title="Snippet" codeOnly [code]="{ html: '<b>hi</b>' }" />`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('sc-code-block').textContent).toContain('<b>hi</b>');
  });
});
