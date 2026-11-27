import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTimelineAlign } from './timeline.types';
import { FX_TIMELINE } from './timeline.module';

@Component({
  imports: [FX_TIMELINE],
  template: `
    <fx-timeline aria-label="Order" [value]="events" [align]="align()">
      @if (withOpposite()) {
        <ng-template fxTimelineOpposite let-event>date {{ event.date }}</ng-template>
      }
      <ng-template fxTimelineContent let-event let-i="index"
        >{{ i }}:{{ event.status }}</ng-template
      >
      <ng-template fxTimelineMarker let-event>marker {{ event.status }}</ng-template>
    </fx-timeline>
  `,
})
class Host {
  readonly events = [
    { status: 'Ordered', date: 'Mon' },
    { status: 'Shipped', date: 'Tue' },
    { status: 'Delivered', date: 'Wed' },
  ];
  readonly align = signal<FxTimelineAlign>('left');
  readonly withOpposite = signal(true);
}

describe('FxTimeline', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const items = () => Array.from(el.querySelectorAll('li'));
    return { fixture, el, items, host: fixture.componentInstance };
  }

  it('renders one list item per event with content, opposite and hidden marker', () => {
    const { el, items } = setup();
    expect(el.querySelectorAll('ol').length).toBe(1);
    expect(items().length).toBe(3);
    expect(items()[1].textContent).toContain('1:Shipped');
    expect(items()[1].textContent).toContain('date Tue');
    expect(items()[1].querySelector('[aria-hidden="true"]')!.textContent).toContain(
      'marker Shipped',
    );
  });

  it('moves the content side with align, alternating per event', async () => {
    const { fixture, items, host } = setup();
    const sides = () => items().map((li) => li.getAttribute('data-content-side'));
    expect(sides()).toEqual(['end', 'end', 'end']);

    host.align.set('right');
    await fixture.whenStable();
    expect(sides()).toEqual(['start', 'start', 'start']);

    host.align.set('alternate');
    await fixture.whenStable();
    expect(sides()).toEqual(['end', 'start', 'end']);
  });
});
