import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';

/**
 * Scrolls a fixed-size virtual list just enough to show row `index` (no jump when it is already
 * visible). The CDK's `scrollToIndex()` always moves the row to the top, which is wrong for arrow
 * key navigation. Shared by the option list and the table.
 * Building block, not part of the documented API.
 */
export function keepIndexInView(
  viewport: CdkVirtualScrollViewport,
  index: number,
  itemSize: number,
): void {
  const top = index * itemSize;
  const scrollTop = viewport.measureScrollOffset('top');
  const height = viewport.getViewportSize();
  if (top < scrollTop) viewport.scrollToOffset(top);
  else if (top + itemSize > scrollTop + height) viewport.scrollToOffset(top + itemSize - height);
}
