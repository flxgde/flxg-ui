export const SLIDER_HOST_HORIZONTAL = 'block w-full px-2 py-2';
export const SLIDER_HOST_VERTICAL = 'block h-(--fx-slider-length,10rem) w-fit px-2 py-2';

export const SLIDER_TRACK_HORIZONTAL =
  'relative h-(--fx-slider-track-size,0.375rem) w-full rounded-full bg-fx-bg-emphasis';
export const SLIDER_TRACK_VERTICAL =
  'relative h-full w-(--fx-slider-track-size,0.375rem) rounded-full bg-fx-bg-emphasis';

/** Filled part; transitions only while `data-animate` is set (keyboard jumps). */
const FILL =
  'absolute rounded-full bg-fx-primary data-animate:transition-[inset-inline-start,bottom,width,height] data-animate:duration-fx data-animate:ease-fx';

export const SLIDER_FILL_HORIZONTAL = `${FILL} inset-y-0`;
export const SLIDER_FILL_VERTICAL = `${FILL} inset-x-0`;

const THUMB =
  'absolute size-(--fx-slider-thumb-size,1rem) cursor-grab rounded-full border-2 border-fx-primary bg-fx-bg shadow-fx fx-focus-ring aria-invalid:border-fx-danger aria-disabled:cursor-not-allowed active:cursor-grabbing data-animate:transition-[inset-inline-start,bottom] data-animate:duration-fx data-animate:ease-fx';
export const SLIDER_THUMB_HORIZONTAL = `${THUMB} top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2`;
export const SLIDER_THUMB_VERTICAL = `${THUMB} left-1/2 -translate-x-1/2 translate-y-1/2`;

/** Class strings for the host, track and thumbs of one orientation. */
export function sliderStyles(horizontal: boolean) {
  const fill = horizontal ? SLIDER_FILL_HORIZONTAL : SLIDER_FILL_VERTICAL;
  return horizontal
    ? {
        host: SLIDER_HOST_HORIZONTAL,
        track: SLIDER_TRACK_HORIZONTAL,
        thumb: SLIDER_THUMB_HORIZONTAL,
        fill,
      }
    : {
        host: SLIDER_HOST_VERTICAL,
        track: SLIDER_TRACK_VERTICAL,
        thumb: SLIDER_THUMB_VERTICAL,
        fill,
      };
}
