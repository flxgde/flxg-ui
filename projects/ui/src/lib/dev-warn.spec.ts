import { fxDevWarn } from './dev-warn';

describe('fxDevWarn', () => {
  it('prefixes the scope', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    fxDevWarn('table', 'problem');
    expect(warn).toHaveBeenCalledWith('[fx-table] problem');
    warn.mockRestore();
  });
});
