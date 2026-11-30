import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FETCH_DOCS_VERSIONS, VersionPicker } from './version-picker';

@Component({ selector: 'sc-host', imports: [VersionPicker], template: '<sc-version-picker />' })
class Host {}

const base = document.createElement('base');

async function render(response: Response | Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(await response));
  base.href = 'https://docs.example/v0.1/';
  document.head.append(base);
  TestBed.configureTestingModule({
    providers: [{ provide: FETCH_DOCS_VERSIONS, useValue: true }],
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('VersionPicker', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    base.remove();
  });

  it('renders nothing when versions.json is missing or malformed', async () => {
    expect((await render(new Response('', { status: 404 }))).querySelector('select')).toBeNull();
    TestBed.resetTestingModule();
    expect((await render(new Response('{"latest":"0.2"}'))).querySelector('select')).toBeNull();
  });

  it('lists the versions and preselects the one of this build', async () => {
    const body = JSON.stringify({ latest: '0.2', versions: ['0.2', '0.1'] });
    const select = (await render(new Response(body))).querySelector<HTMLSelectElement>(
      'select[aria-label="Docs version"]',
    );
    expect(select).not.toBeNull();
    expect([...select!.options].map((o) => o.text.trim())).toEqual(['v0.2 (latest)', 'v0.1']);
    expect(select!.value).toBe('0.1');
  });
});
