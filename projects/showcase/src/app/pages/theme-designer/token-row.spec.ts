import { TestBed } from '@angular/core/testing';
import { ScThemeOverrides } from './theme-overrides';
import { OPTIONAL_TOKEN_GROUP } from './optional-tokens';
import { ScTokenRow } from './token-row';

describe('ScTokenRow with an optional token', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
    });
  });
  afterEach(() => {
    document.getElementById('fx-theme-designer')?.remove();
    vi.unstubAllGlobals();
  });

  it('shows a derived placeholder, pins a typed value and clears it with Reset', async () => {
    const fixture = TestBed.createComponent(ScTokenRow);
    const probe = document.createElement('div');
    document.body.appendChild(probe);
    fixture.componentRef.setInput('token', OPTIONAL_TOKEN_GROUP.tokens[0]);
    fixture.componentRef.setInput('scope', 'light');
    fixture.componentRef.setInput('probe', probe);
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('input[fxInput]')!;
    expect(input.value).toBe('');
    expect(input.placeholder).toMatch(/^derived: /);

    input.value = 'navy';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(TestBed.inject(ScThemeOverrides).light()['--fx-primary-text']).toBe('navy');
    expect(input.value).toBe('navy');

    el.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(TestBed.inject(ScThemeOverrides).light()['--fx-primary-text']).toBeUndefined();
    expect(input.value).toBe('');
    probe.remove();
  });
});
