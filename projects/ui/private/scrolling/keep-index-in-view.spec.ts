import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { keepIndexInView } from './keep-index-in-view';

function viewport(scrollTop: number, height: number) {
  const scrollToOffset = vi.fn();
  const fake = {
    measureScrollOffset: () => scrollTop,
    getViewportSize: () => height,
    scrollToOffset,
  } as unknown as CdkVirtualScrollViewport;
  return { fake, scrollToOffset };
}

describe('keepIndexInView', () => {
  // 10 rows of 20px are visible (200px) starting at offset 100, i.e. rows 5..14.
  it('does not scroll while the row is fully visible', () => {
    const { fake, scrollToOffset } = viewport(100, 200);
    keepIndexInView(fake, 5, 20);
    keepIndexInView(fake, 14, 20);
    expect(scrollToOffset).not.toHaveBeenCalled();
  });

  it('scrolls just enough to reveal a row above or below', () => {
    const above = viewport(100, 200);
    keepIndexInView(above.fake, 3, 20);
    expect(above.scrollToOffset).toHaveBeenCalledWith(60);

    const below = viewport(100, 200);
    keepIndexInView(below.fake, 15, 20);
    expect(below.scrollToOffset).toHaveBeenCalledWith(120);
  });
});
