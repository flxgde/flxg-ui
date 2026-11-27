import { execFileSync } from 'node:child_process';

/** The schematic engine `require`s plain JS, so the specs run against the compiled output. */
export default function setup(): void {
  execFileSync('node', ['scripts/build-schematics.mjs', 'tmp/schematics'], { stdio: 'inherit' });
}
