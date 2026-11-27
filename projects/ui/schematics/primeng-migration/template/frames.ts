import { templateMappings, unmappedTemplates } from '../mapping';

/** One open element while visiting; `name` is `undefined` for a nested `<ng-template>` (a new scope). */
export interface Frame {
  name?: string;
  /** Template names (`footer`, ...) of this element that already use our directive. */
  converted: Set<string>;
}

export const hosts = new Set(templateMappings.flatMap((row) => row.hosts));

/** Template names that PrimeNG hosts know; a plain `#x` with such a name is treated like `pTemplate="x"`. */
export const knownNames = new Set([
  ...templateMappings.map((row) => row.replace),
  ...unmappedTemplates,
]);

export const isHost = (frame: Frame | undefined): frame is Frame & { name: string } =>
  !!frame?.name && hosts.has(frame.name);

/** The nearest PrimeNG host around the current position (not looking through nested `<ng-template>`s). */
export function nearestHost(frames: Frame[]): (Frame & { name: string }) | undefined {
  for (let i = frames.length - 1; i >= 0; i--) {
    const frame = frames[i];
    if (frame.name === undefined) return undefined;
    if (isHost(frame)) return frame;
  }
  return undefined;
}

/** The row of `host` that handles the template `name`. */
export const rowOf = (host: string, name: string) =>
  templateMappings.find((row) => row.hosts.includes(host) && row.replace === name);

/** Marks directives that are already in place (a converted first template, idempotency of the duplicate check). */
export function registerExisting(frames: Frame[], attributes: { name: string }[]): void {
  const parent = frames.at(-1);
  if (!isHost(parent)) return;
  for (const row of templateMappings) {
    if (row.hosts.includes(parent.name) && attributes.some((a) => a.name === row.replaceWith)) {
      parent.converted.add(row.replace);
    }
  }
}
