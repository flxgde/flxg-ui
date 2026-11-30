/** Shape of `versions.json` at the docs root, generated in CI from the release tags (scripts/build-versions.mjs). */
export interface DocsVersions {
  /** Version served at the docs root, e.g. `0.2`. */
  latest: string;
  /** All released versions, newest first, e.g. `['0.2', '0.1']`. */
  versions: string[];
}

const MINOR = /^\d+\.\d+$/;
const VERSION_DIR = /\/v(\d+\.\d+)\/$/;

/** The version a build was made for (`/v0.1/` base href), or `null` for the root build (latest, or `npm start`). */
export function buildVersion(baseUri: string): string | null {
  return VERSION_DIR.exec(new URL(baseUri).pathname)?.[1] ?? null;
}

/** Docs root of the host: the base href without its `/vX.Y/` directory. */
export function docsRoot(baseUri: string): string {
  const url = new URL(baseUri);
  url.pathname = url.pathname.replace(VERSION_DIR, '/');
  url.search = '';
  url.hash = '';
  return url.href;
}

/** Address of a version: the latest lives at the docs root, every other one under `vX.Y/`. */
export function versionUrl(root: string, version: string, latest: string): string {
  return version === latest ? root : `${root}v${version}/`;
}

/** Returns `null` for anything that is not a valid `versions.json`. */
export function parseVersions(data: unknown): DocsVersions | null {
  const { latest, versions } = (data ?? {}) as Partial<DocsVersions>;
  const valid = Array.isArray(versions) && versions.every((v) => MINOR.test(String(v)));
  return typeof latest === 'string' && valid && versions.includes(latest)
    ? { latest, versions }
    : null;
}
