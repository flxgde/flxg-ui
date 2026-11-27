import { PRIMARY_PRESETS, accentTokens } from './theme-presets';

describe('accentTokens', () => {
  const accent = PRIMARY_PRESETS.find((p) => !p.light.text)!;

  it('pins the derived primary text when the preset pins its own, so it does not stay', () => {
    expect(accentTokens(accent, 'light', 'Relief')['--fx-primary-text']).toContain('color-mix');
  });

  it('pins no primary text for an accent without one on a preset that has none', () => {
    expect(accentTokens(accent, 'light', 'Default')).not.toHaveProperty('--fx-primary-text');
    expect(accentTokens(accent, 'light')).not.toHaveProperty('--fx-primary-text');
  });
});
