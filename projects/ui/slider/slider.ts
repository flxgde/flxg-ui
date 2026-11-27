import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FxFormControl, injectFxConfig, injectId, provideFxValueAccessor } from '@flxg/ui';
import {
  keyTarget,
  limitThumb,
  nearestThumb,
  normalizeValues,
  pointerRatio,
  snap,
} from './slider.math';
import { sliderStyles } from './slider.styles';
import { buildThumbs, fillRange } from './slider.thumbs';
import { FxSliderOrientation, FxSliderValue } from './slider.types';

/**
 * Slider with one thumb, or two thumbs with `range` (value `[from, to]`). Thumbs are
 * `role="slider"` elements: arrow keys change the value by `step`, PageUp/PageDown by 10 steps,
 * Home/End jump to the ends; the range thumbs cannot cross. Clicking the track moves the nearest
 * thumb, thumbs can be dragged.
 *
 * ```html
 * <fx-slider [(value)]="volume" aria-label="Volume" />
 * <fx-slider range [(value)]="prices" [min]="0" [max]="500" [step]="10" />
 * ```
 *
 * CSS variables: `--fx-slider-length` (height of a vertical slider), `--fx-slider-track-size`,
 * `--fx-slider-thumb-size`.
 */
@Component({
  selector: 'fx-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideFxValueAccessor(() => FxSlider)],
  host: {
    '[class]': 'styles().host',
    '[class.touch-none]': '!isDisabled()',
    '[class.opacity-60]': 'isDisabled()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerEnd()',
    '(pointercancel)': 'onPointerEnd()',
  },
  templateUrl: './slider.html',
})
export class FxSlider extends FxFormControl<FxSliderValue> {
  readonly value = model<FxSliderValue>(0);
  readonly min = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly max = input(100, { transform: (v: unknown) => numberAttribute(v, 100) });
  readonly step = input(1, { transform: (v: unknown) => numberAttribute(v, 1) });
  /** Two thumbs; the value is `[from, to]`. */
  readonly range = input(false, { transform: booleanAttribute });
  readonly orientation = input<FxSliderOrientation>('horizontal');
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Emits the value when the user finishes an interaction (pointer released, key pressed). */
  readonly slideEnded = output<FxSliderValue>();

  private readonly labels = injectFxConfig().labels;
  private readonly dir = inject(Directionality);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly baseId = injectId('slider');
  private dragging: number | null = null;

  protected readonly animate = signal(false);
  protected readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly styles = computed(() => sliderStyles(this.horizontal()));

  /** Current thumb values, clamped; a range is always sorted. */
  private readonly values = computed(() =>
    normalizeValues(this.value(), this.range(), this.min(), this.max()),
  );

  protected readonly thumbs = computed(() =>
    buildThumbs(this.values(), {
      baseId: this.baseId,
      min: this.min(),
      max: this.max(),
      range: this.range(),
      ariaLabel: this.ariaLabel(),
      ariaLabelledby: this.ariaLabelledby(),
      names: [this.labels.sliderMin, this.labels.sliderMax],
    }),
  );

  protected readonly fill = computed(() => fillRange(this.thumbs()));

  protected override coerceValue(value: unknown): FxSliderValue {
    if (Array.isArray(value)) {
      return [Number(value[0]) || 0, Number(value[1]) || 0];
    }
    return Number(value) || 0;
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.isDisabled() || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const flip = this.horizontal() && this.dir.value === 'rtl';
    const target = keyTarget(
      event.key,
      this.values()[index],
      this.step(),
      this.min(),
      this.max(),
      flip,
    );
    if (target === null) {
      return;
    }
    event.preventDefault();
    this.animate.set(true);
    this.setThumb(index, target);
    this.slideEnded.emit(this.value());
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.isDisabled() || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.animate.set(false);
    const onThumb = (event.target as HTMLElement)
      .closest('[data-thumb]')
      ?.getAttribute('data-thumb');
    const raw = this.valueAt(event);
    this.dragging = onThumb != null ? Number(onThumb) : nearestThumb(raw, this.values());
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.host.querySelector<HTMLElement>(`[data-thumb="${this.dragging}"]`)?.focus();
    if (onThumb == null) {
      this.setThumb(this.dragging, raw);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragging != null) {
      this.setThumb(this.dragging, this.valueAt(event));
    }
  }

  protected onPointerEnd(): void {
    if (this.dragging != null) {
      this.dragging = null;
      this.slideEnded.emit(this.value());
    }
  }

  /** Value under the pointer, before snapping. */
  private valueAt(event: PointerEvent): number {
    const rect = this.track().nativeElement.getBoundingClientRect();
    const ratio = pointerRatio(event, rect, this.horizontal(), this.dir.value === 'rtl');
    return this.min() + ratio * (this.max() - this.min());
  }

  private setThumb(index: number, raw: number): void {
    const values = this.values();
    const next = limitThumb(snap(raw, this.min(), this.max(), this.step()), index, values);
    if (next === values[index]) {
      return;
    }
    const updated = values.map((v, i) => (i === index ? next : v));
    this.updateValue(this.range() ? [updated[0], updated[1]] : updated[0]);
  }
}
