import { FxOptionBlock, FxOptionRow, isOptionGroup } from './listbox.types';
import { FxOptionEntry } from '@flxgde/ui';

/** Groups the entries into blocks: one per group, consecutive plain options share a block. */
export function buildBlocks(entries: readonly FxOptionEntry[], listId: string): FxOptionBlock[] {
  const blocks: FxOptionBlock[] = [];
  let index = 0;
  entries.forEach((entry, n) => {
    if (isOptionGroup(entry)) {
      const options = entry.items.map((item) => ({
        kind: 'option' as const,
        item,
        index: index++,
      }));
      blocks.push({ header: { id: `${listId}-group-${n}`, group: entry }, options });
      return;
    }
    const last = blocks[blocks.length - 1];
    const row = { kind: 'option' as const, item: entry, index: index++ };
    if (last && !last.header) last.options.push(row);
    else blocks.push({ options: [row] });
  });
  return blocks;
}

/** Flat rows (group headers + options) for virtual scrolling. */
export function buildRows(blocks: readonly FxOptionBlock[]): FxOptionRow[] {
  return blocks.flatMap((block): FxOptionRow[] => [
    ...(block.header ? [{ kind: 'header' as const, ...block.header }] : []),
    ...block.options,
  ]);
}
