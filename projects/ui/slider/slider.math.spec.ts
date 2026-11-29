import { decimals, keyTarget, nearestThumb, pointerRatio, snap } from './slider.math';

describe('slider math', () => {
  it('keyTarget follows the visual direction in RTL and ignores other keys', () => {
    expect(keyTarget('ArrowRight', 10, 2, 0, 100, false)).toBe(12);
    expect(keyTarget('ArrowRight', 10, 2, 0, 100, true)).toBe(8);
    expect(keyTarget('ArrowLeft', 10, 2, 0, 100, true)).toBe(12);
    // vertical sliders pass flip=false: Up always increases
    expect(keyTarget('ArrowUp', 10, 2, 0, 100, false)).toBe(12);
    expect(keyTarget('ArrowDown', 10, 2, 0, 100, false)).toBe(8);
    expect(keyTarget('PageUp', 10, 2, 0, 100, false)).toBe(30);
    expect(keyTarget('Home', 10, 2, 0, 100, false)).toBe(0);
    expect(keyTarget('End', 10, 2, 0, 100, false)).toBe(100);
    expect(keyTarget('a', 10, 2, 0, 100, false)).toBeNull();
  });

  it('nearestThumb picks by distance and by side on a tie', () => {
    expect(nearestThumb(5, [20])).toBe(0);
    expect(nearestThumb(30, [20, 80])).toBe(0);
    expect(nearestThumb(70, [20, 80])).toBe(1);
    expect(nearestThumb(10, [50, 50])).toBe(0);
    expect(nearestThumb(90, [50, 50])).toBe(1);
  });

  it('snap handles exponent notation and steps that do not divide the range', () => {
    expect(decimals(1.5e-7)).toBe(8);
    expect(snap(0.3, 0, 1, 0.1)).toBe(0.3);
    // 0..10 with step 3: the last reachable value is 9
    expect(snap(10, 0, 10, 3)).toBe(9);
  });

  it('pointerRatio has no ratio for a track without size (hidden container)', () => {
    const rect = { left: 10, top: 10, width: 0, height: 0 } as DOMRect;
    const at = (x: number, y: number) => ({ clientX: x, clientY: y }) as PointerEvent;
    expect(pointerRatio(at(10, 10), rect, true, false)).toBeNull();
    expect(pointerRatio(at(50, 10), rect, true, false)).toBeNull();
    expect(pointerRatio(at(10, 50), rect, false, false)).toBeNull();
    const sized = { left: 0, top: 0, width: 100, height: 100 } as DOMRect;
    expect(pointerRatio(at(25, 0), sized, true, false)).toBe(0.25);
    expect(pointerRatio(at(25, 0), sized, true, true)).toBe(0.75);
  });
});
