import { TestBed } from '@angular/core/testing';
import { FX_CONFIG, provideFxUi } from './config';

describe('provideFxUi', () => {
  it('drops a locale that is not a valid BCP 47 tag', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    TestBed.configureTestingModule({ providers: [provideFxUi({ locale: 'de_DE' })] });
    const locale = TestBed.inject(FX_CONFIG).locale;
    expect(locale).toBeUndefined();
    expect(() => new Intl.DateTimeFormat(locale)).not.toThrow();
    warn.mockRestore();
  });

  it('keeps a valid locale', () => {
    TestBed.configureTestingModule({ providers: [provideFxUi({ locale: 'de-DE' })] });
    expect(TestBed.inject(FX_CONFIG).locale).toBe('de-DE');
  });
});
