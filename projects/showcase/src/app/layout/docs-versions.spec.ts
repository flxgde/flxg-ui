import { buildVersion, docsRoot, parseVersions, versionUrl } from './docs-versions';

describe('docs versions', () => {
  it('finds the version and the docs root of a versioned build', () => {
    expect(buildVersion('https://docs.example/ui/v0.1/')).toBe('0.1');
    expect(docsRoot('https://docs.example/ui/v0.1/')).toBe('https://docs.example/ui/');
  });

  it('treats the root build and the dev server as unversioned', () => {
    expect(buildVersion('http://localhost:4200/')).toBeNull();
    expect(docsRoot('http://localhost:4200/')).toBe('http://localhost:4200/');
  });

  it('serves the latest version at the root and the others under their directory', () => {
    expect(versionUrl('https://docs.example/', '0.2', '0.2')).toBe('https://docs.example/');
    expect(versionUrl('https://docs.example/', '0.1', '0.2')).toBe('https://docs.example/v0.1/');
  });

  it('rejects a malformed versions.json', () => {
    expect(parseVersions({ latest: '0.2', versions: ['0.2', '0.1'] })?.versions).toHaveLength(2);
    expect(parseVersions({ latest: '0.2' })).toBeNull();
    expect(parseVersions(null)).toBeNull();
    expect(parseVersions({ latest: '0.3', versions: ['0.2'] })).toBeNull();
    expect(parseVersions({ latest: '0.2', versions: ['0.2', 'next'] })).toBeNull();
  });
});
