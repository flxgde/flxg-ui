import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScDemo } from './demo';

@Component({
  imports: [ScDemo],
  template: `<sc-demo title="Demo" example="x/y"><i>live</i></sc-demo>`,
})
class Host {}

const SOURCE = 'const a = 1;';
const text = (body: string) => new Response(body, { headers: { 'content-type': 'text/plain' } });

async function setup(fetchMock: () => Promise<Response>) {
  const fetchSpy = vi.fn(fetchMock);
  vi.stubGlobal('fetch', fetchSpy);
  const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  return {
    fetchSpy,
    el,
    tab: async (label: string) => {
      [...el.querySelectorAll<HTMLButtonElement>('[role=tab]')]
        .find((t) => t.textContent?.trim() === label)!
        .click();
      await fixture.whenStable();
    },
    previewHidden: () => el.querySelector('i')!.closest('[hidden]') !== null,
    code: () => el.querySelector('sc-code-block')?.textContent ?? '',
    copy: () => [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Copy'),
  };
}

describe('ScDemo', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads the example file on demand and shows it instead of the preview', async () => {
    const demo = await setup(async () => text(SOURCE));
    expect(demo.previewHidden()).toBe(false);
    expect(demo.fetchSpy).not.toHaveBeenCalled();

    await demo.tab('TS');
    expect(demo.previewHidden()).toBe(true);
    expect(demo.fetchSpy).toHaveBeenCalledWith('examples/x/y.example.ts');
    await vi.waitFor(() => expect(demo.code()).toContain(SOURCE), { timeout: 5000 });
    expect(demo.copy()).toBeDefined();
  });

  it('offers no copy while loading and retries after an HTML fallback response', async () => {
    let respond!: (r: Response) => void;
    const demo = await setup(() => new Promise<Response>((resolve) => (respond = resolve)));

    await demo.tab('TS');
    expect(demo.code()).toContain('Loading');
    expect(demo.copy()).toBeUndefined();

    respond(new Response('<html></html>', { headers: { 'content-type': 'text/html' } }));
    await vi.waitFor(() => expect(demo.code()).toContain('could not be loaded'));
    expect(demo.copy()).toBeUndefined();

    await demo.tab('Preview');
    await demo.tab('TS');
    expect(demo.code()).toContain('Loading');
    respond(text(SOURCE));
    await vi.waitFor(() => expect(demo.code()).toContain(SOURCE));
    expect(demo.copy()).toBeDefined();
  });

  it('shows hand-written snippets of demos without an example file', async () => {
    @Component({
      imports: [ScDemo],
      template: `<sc-demo title="Snippet" codeOnly [code]="{ html: '<b>hi</b>' }" />`,
    })
    class Snippet {}
    const fixture = TestBed.createComponent(Snippet);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('sc-code-block').textContent).toContain('<b>hi</b>');
  });
});
