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
import { FxFormControl, injectFxConfig, injectId, provideFxValueAccessor } from '@flxgde/ui';
import {
  UNDECIDED,
  coerceSliderValue,
  dragStartThumb,
  keyTarget,
  limitThumb,
  normalizeValues,
  pointerRatio,
  snap,
  stepAttribute,
  undecidedThumb,
} from './slider.math';
import { sliderStyles } from './slider.styles';
import { buildThumbs, fillRange } from './slider.thumbs';
import { FxSliderOrientation, FxSliderValue } from './slider.types';

/**
 * Slider with one thumb, or two thumbs with `range` (value `[from, to]`). Thumbs are
 * `role="slider"` elements: arrow keys change the value by `step`, PageUp/PageDown by 10 steps,
 * Home/End jump to the ends; the range thumbs cannot cross. Clicking the track moves the nearest
 * thumb, thumbs can be dragged. `required` only affects validation (`aria-required` is not
 * allowed on `role="slider"`).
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
    '[attr.aria-label]': 'null', // the name lives on the thumbs
    '[attr.aria-labelledby]': 'null',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerEnd()',
    '(pointercancel)': 'onPointerEnd()',
  },
  templateUrl: './slider.html',
})
export class FxSlider extends FxFormControl<FxSliderValue> {
  /** Value: a number, or `[from, to]` with `range`. */
  readonly value = model<FxSliderValue>(0);
  /** Lower bound. Swapped with `max` when larger. */
  readonly min = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Upper bound. */
  readonly max = input(100, { transform: (v: unknown) => numberAttribute(v, 100) });
  /**
   * Increment, must be positive (otherwise 1). If it does not divide the range, the last reachable
   * value is the last step below `max`, like a native range input.
   */
  readonly step = input(1, { transform: stepAttribute });
  /** Two thumbs that cannot cross; the value is `[from, to]`. */
  readonly range = input(false, { transform: booleanAttribute });
  /** Vertical sliders grow upwards. */
  readonly orientation = input<FxSliderOrientation>('horizontal');
  /** Accessible name of the thumbs; with `range` "Minimum" / "Maximum" is appended. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Id of a label element; with `range` the thumb's "Minimum" / "Maximum" name is appended. */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Emits the value when a pointer interaction ends or a key press changed it. */
  readonly slideEnded = output<FxSliderValue>();

  private readonly labels = injectFxConfig().labels;
  private readonly dir = inject(Directionality);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly baseId = injectId('slider');
  private dragging: number | null = null;

  protected readonly animate = signal(false);
  private readonly lo = computed(() => Math.min(this.min(), this.max()));
  private readonly hi = computed(() => Math.max(this.min(), this.max()));
  protected readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly styles = computed(() => sliderStyles(this.horizontal()));

  /** Current thumb values, clamped; a range is always sorted. */
  private readonly values = computed(() =>
    normalizeValues(this.value(), this.range(), this.lo(), this.hi()),
  );

  protected readonly thumbs = computed(() =>
    buildThumbs(this.values(), {
      baseId: this.baseId,
      min: this.lo(),
      max: this.hi(),
      range: this.range(),
      ariaLabel: this.ariaLabel(),
      ariaLabelledby: this.ariaLabelledby(),
      names: [this.labels.sliderMin, this.labels.sliderMax],
    }),
  );

  protected readonly fill = computed(() => fillRange(this.thumbs()));

  protected override coerceValue(value: unknown): FxSliderValue {
    return coerceSliderValue(value);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.isDisabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    const flip = this.horizontal() && this.dir.value === 'rtl';
    const target = keyTarget(
      event.key,
      this.values()[index],
      this.step(),
      this.lo(),
      this.hi(),
      flip,
    );
    if (target === null) return;
    event.preventDefault();
    this.animate.set(true);
    if (this.setThumb(index, target)) {
      this.slideEnded.emit(this.value());
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    const raw = this.valueAt(event);
    if (this.isDisabled() || event.button !== 0 || raw === null) return;
    event.preventDefault();
    this.animate.set(false);
    const pressed = (event.target as HTMLElement)
      .closest('[data-thumb]')
      ?.getAttribute('data-thumb');
    this.dragging = dragStartThumb(pressed, raw, this.values());
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.host.querySelector<HTMLElement>(`[data-thumb="${pressed ?? this.dragging}"]`)?.focus();
    if (pressed == null) this.setThumb(this.dragging, raw);
  }

  protected onPointerMove(event: PointerEvent): void {
    const raw = this.valueAt(event);
    if (this.dragging == null || raw === null) return;
    if (this.dragging === UNDECIDED) {
      const at = snap(raw, this.lo(), this.hi(), this.step());
      this.dragging = undecidedThumb(this.dragging, at, this.values()[0]);
      this.host.querySelector<HTMLElement>(`[data-thumb="${this.dragging}"]`)?.focus();
    }
    if (this.dragging !== UNDECIDED) this.setThumb(this.dragging, raw);
  }

  protected onPointerEnd(): void {
    if (this.dragging != null) {
      this.dragging = null;
      this.slideEnded.emit(this.value());
    }
  }

  /** Value under the pointer, before snapping; `null` when the track has no size (hidden). */
  private valueAt(event: PointerEvent): number | null {
    const rect = this.track().nativeElement.getBoundingClientRect();
    const ratio = pointerRatio(event, rect, this.horizontal(), this.dir.value === 'rtl');
    return ratio === null ? null : this.lo() + ratio * (this.hi() - this.lo());
  }

  /** Returns whether the value changed. */
  private setThumb(index: number, raw: number): boolean {
    const values = this.values();
    const next = limitThumb(snap(raw, this.lo(), this.hi(), this.step()), index, values);
    if (next === values[index]) {
      return false;
    }
    const updated = values.map((v, i) => (i === index ? next : v));
    this.updateValue(this.range() ? [updated[0], updated[1]] : updated[0]);
    return true;
  }
}
