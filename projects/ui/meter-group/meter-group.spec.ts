import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxMeterGroup } from './meter-group';
import { FxMeterItem } from './meter-group.types';

describe('FxMeterGroup', () => {
  it('exposes each segment as a meter and never exceeds the whole bar', async () => {
    @Component({
      imports: [FxMeterGroup],
      template: `<fx-meter-group [value]="items" [max]="50" />`,
    })
    class Host {
      items: FxMeterItem[] = [
        { label: 'Apps', value: 20 },
        { label: 'Media', value: 40 },
      ];
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const meters = [...fixture.nativeElement.querySelectorAll('[role=meter]')] as HTMLElement[];

    expect(meters.map((m) => m.getAttribute('aria-label'))).toEqual(['Apps', 'Media']);
    expect(meters.map((m) => m.getAttribute('aria-valuenow'))).toEqual(['20', '40']);
    expect(meters[0].getAttribute('aria-valuemax')).toBe('50');
    // 20 / 50 = 40 %; 40 / 50 would be 80 % but only 60 % is left.
    expect(meters.map((m) => m.style.width)).toEqual(['40%', '60%']);
  });
});
