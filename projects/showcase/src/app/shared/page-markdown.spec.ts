import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SC_DOC } from './index';

@Component({
  imports: [SC_DOC],
  template: `<sc-page title="Test" importPath="@flxgde/ui/button" symbols="FxButton" />`,
})
class Host {}

async function render(path: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path, component: Host }])],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(`/${path}`);
  return harness.routeNativeElement as HTMLElement;
}

describe('ScPageMarkdown', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('copies the markdown file of the page to the clipboard', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '# Button' });
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const el = await render('button');

    (el.querySelector('sc-page-markdown button') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('# Button'));
    expect(fetchMock).toHaveBeenCalledWith('llms/components/button.md');
    expect(el.querySelector('sc-page-markdown a')?.getAttribute('href')).toBe(
      'llms/components/button.md',
    );
  });

  it('writes a text/plain blob with ClipboardItem, whatever type the server sends', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '# Button' });
    const write = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('navigator', { clipboard: { write } });
    vi.stubGlobal(
      'ClipboardItem',
      class {
        constructor(readonly items: Record<string, Promise<Blob>>) {}
      },
    );
    const el = await render('button');

    (el.querySelector('sc-page-markdown button') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(write).toHaveBeenCalled());
    const blob = await write.mock.calls[0][0][0].items['text/plain'];
    expect(blob.type).toBe('text/plain');
    expect(blob.size).toBe('# Button'.length); // jsdom's Blob has no text()
  });

  it('offers no markdown on the theme designer', async () => {
    const el = await render('theme-designer');
    expect(el.querySelector('sc-page-markdown')).toBeNull();
  });
});
