import { fxFormat } from '@flxgde/ui/private';
/** Picks the singular label for a count of 1, otherwise the plural one with `{0}` replaced by the count. */
export function countLabel(count: number, one: string, many: string): string {
  return count === 1 ? one : fxFormat(many, [count]);
}
