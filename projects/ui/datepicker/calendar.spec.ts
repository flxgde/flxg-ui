import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideFxUi } from '@flxgde/ui';
import { FxCalendar } from './calendar';
import { FxDateRange } from './date-range';

const LABEL = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });

@Component({
  imports: [FxCalendar],
  template: `<fx-calendar
    [selectionMode]="mode()"
    [minDate]="min()"
    [maxDate]="max()"
    [showTime]="time()"
    [(value)]="value"
    (selected)="picks.push($event)"
  />`,
})
class Host {
  readonly value = signal<Date | FxDateRange | null>(null);
  readonly mode = signal<'single' | 'range'>('single');
  readonly min = signal<Date | null>(null);
  readonly max = signal<Date | null>(null);
  readonly time = signal(false);
  readonly picks: unknown[] = [];
}

function press(element: Element, key: string, init: KeyboardEventInit = {}): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
  );
}

async function mount(setup: (host: Host) => void = () => {}) {
  const fixture = TestBed.createComponent(Host);
  setup(fixture.componentInstance);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  return {
    host: fixture.componentInstance,
    root,
    stable,
    day: (y: number, m: number, d: number) =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('[role=gridcell] button')).find(
        (b) => b.getAttribute('aria-label') === LABEL.format(new Date(y, m, d)),
      )!,
    byLabel: (label: string) =>
      root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!,
    title: () => root.querySelector('[aria-live]')!.textContent!.trim(),
    focusedLabel: () => document.activeElement?.getAttribute('aria-label'),
  };
}

describe('FxCalendar', () => {
  beforeEach(() => {
    // "Today" decides which month shows without a value.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 0, 1, 9, 30));
    TestBed.configureTestingModule({
      providers: [provideFxUi({ locale: 'en-US', firstDayOfWeek: 0 })],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('moves the focus with the keyboard and selects with Enter', async () => {
    const t = await mount((host) => host.value.set(new Date(2026, 0, 15)));
    t.day(2026, 0, 15).focus();
    const steps: [string, KeyboardEventInit, Date][] = [
      ['ArrowRight', {}, new Date(2026, 0, 16)],
      ['ArrowDown', {}, new Date(2026, 0, 23)],
      ['PageDown', {}, new Date(2026, 1, 23)],
      ['Home', {}, new Date(2026, 1, 22)],
      ['End', {}, new Date(2026, 1, 28)],
      ['PageUp', { shiftKey: true }, new Date(2025, 1, 28)],
    ];
    for (const [key, init, expected] of steps) {
      press(document.activeElement!, key, init);
      await t.stable();
      expect(t.focusedLabel()).toBe(LABEL.format(expected));
    }
    press(document.activeElement!, 'Enter');
    await t.stable();
    expect(t.host.value()).toEqual(new Date(2025, 1, 28));
  });

  it('picks a range start, then the end, and swaps an end before the start', async () => {
    const t = await mount((host) => host.mode.set('range'));
    t.day(2026, 0, 10).click();
    await t.stable();
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 10), end: null });
    t.day(2026, 0, 5).click();
    await t.stable();
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 5), end: new Date(2026, 0, 10) });
    t.day(2026, 0, 20).click(); // a complete range starts over
    await t.stable();
    expect(t.host.value()).toEqual({ start: new Date(2026, 0, 20), end: null });
  });

  it('emits "selected" once per completed pick', async () => {
    const t = await mount((host) => host.value.set(new Date(2026, 0, 15)));
    t.day(2026, 0, 10).click();
    await t.stable();
    expect(t.host.picks).toEqual([new Date(2026, 0, 10)]);
    press(document.activeElement!, 'Enter');
    await t.stable();
    expect(t.host.picks.length).toBe(2);
    t.host.mode.set('range');
    t.host.value.set(null);
    await t.stable();
    t.day(2026, 0, 5).click();
    await t.stable();
    expect(t.host.picks.length).toBe(2); // the start alone is not a pick
    t.day(2026, 0, 8).click();
    await t.stable();
    expect(t.host.picks.length).toBe(3);
  });

  it('keeps exactly one enabled tab stop when the value lies outside the limits', async () => {
    const t = await mount((host) => {
      host.value.set(new Date(2025, 11, 1));
      host.min.set(new Date(2026, 0, 10));
      host.max.set(new Date(2026, 1, 20));
    });
    const stops = Array.from(
      t.root.querySelectorAll<HTMLButtonElement>('[role=gridcell] button'),
    ).filter((b) => b.tabIndex === 0 && !b.disabled);
    expect(stops.map((b) => b.getAttribute('aria-label'))).toEqual([
      LABEL.format(new Date(2026, 0, 10)),
    ]);
  });

  it('moves the focus into the new view and navigates it with the keyboard', async () => {
    const t = await mount((host) => host.value.set(new Date(2026, 0, 15)));
    t.root.querySelector<HTMLElement>('[aria-live]')!.click();
    await t.stable();
    expect(t.focusedLabel()).toBe('January');
    press(document.activeElement!, 'End');
    await t.stable();
    expect(t.focusedLabel()).toBe('December');
    t.byLabel('December').click(); // back to the days
    await t.stable();
    t.root.querySelector<HTMLElement>('[aria-live]')!.click();
    t.root.querySelector<HTMLElement>('[aria-live]')!.click();
    await t.stable();
    expect(document.activeElement?.textContent?.trim()).toBe('2026');
    press(document.activeElement!, 'Home');
    await t.stable();
    expect(document.activeElement?.textContent?.trim()).toBe('2020');
  });

  it('disables days outside min / max and stops the navigation at the limits', async () => {
    const t = await mount((host) => {
      host.value.set(new Date(2026, 0, 15));
      host.min.set(new Date(2026, 0, 10));
      host.max.set(new Date(2026, 1, 20));
    });
    expect(t.day(2026, 0, 9).disabled).toBe(true);
    expect(t.day(2026, 0, 10).disabled).toBe(false);
    expect(t.byLabel('Previous month').disabled).toBe(true);
    t.byLabel('Next month').click();
    await t.stable();
    expect(t.title()).toBe('February 2026');
    expect(t.byLabel('Next month').disabled).toBe(true);
    expect(t.day(2026, 1, 21).disabled).toBe(true);
    t.day(2026, 1, 15).focus();
    press(document.activeElement!, 'PageDown'); // would leave the range
    await t.stable();
    expect(t.focusedLabel()).toBe(LABEL.format(new Date(2026, 1, 20)));
  });

  it('switches from days to months to years and back', async () => {
    const t = await mount((host) => host.value.set(new Date(2026, 0, 15)));
    t.root.querySelector<HTMLElement>('[aria-live]')!.click();
    await t.stable();
    expect(t.title()).toBe('2026');
    expect(t.root.querySelector('[role=grid]')).toBeNull();
    t.root.querySelector<HTMLElement>('[aria-live]')!.click();
    await t.stable();
    expect(t.title()).toBe('2020 – 2029');
    Array.from(t.root.querySelectorAll('button'))
      .find((b) => b.textContent!.trim() === '2030')!
      .click();
    await t.stable();
    expect(t.title()).toBe('2030');
    t.byLabel('March').click();
    await t.stable();
    expect(t.title()).toBe('March 2030');
    expect(t.root.querySelector('[role=grid]')).not.toBeNull();
    expect(t.host.value()).toEqual(new Date(2026, 0, 15)); // navigation does not select
  });

  it('marks today and edits the time of the value', async () => {
    vi.setSystemTime(new Date(2026, 2, 10, 9, 30));
    const t = await mount((host) => host.time.set(true));
    expect(t.day(2026, 2, 10).getAttribute('aria-current')).toBe('date');
    const hour = t.root.querySelector<HTMLInputElement>('input[aria-label=Hour]')!;
    hour.value = '14';
    hour.dispatchEvent(new Event('change'));
    await t.stable();
    expect(t.host.value()).toEqual(new Date(2026, 2, 10, 14, 0));
    t.day(2026, 2, 12).click();
    await t.stable();
    expect(t.host.value()).toEqual(new Date(2026, 2, 12, 14, 0));
  });

  it('steps the minute from the typed text, not from the committed value', async () => {
    vi.setSystemTime(new Date(2026, 2, 10, 9, 30));
    const t = await mount((host) => host.time.set(true));
    const minute = t.root.querySelector<HTMLInputElement>('input[aria-label=Minute]')!;
    minute.value = '35'; // typed, `change` not fired yet
    minute.dispatchEvent(new Event('input'));
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }));
    await t.stable();
    expect(t.host.value()).toEqual(new Date(2026, 2, 10, 0, 36));

    // back to the committed minute: the model does not change, the field must still show it
    minute.value = '37';
    minute.dispatchEvent(new Event('input'));
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    await t.stable();
    expect(minute.value).toBe('36');
  });
});
