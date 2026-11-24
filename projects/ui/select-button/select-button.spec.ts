import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FxSelectButton } from './select-button';

describe('FxSelectButton', () => {
  it('selects and clears a single value, or keeps it without allowEmpty', async () => {
    @Component({
      imports: [FxSelectButton, FormsModule],
      template: `
        <fx-select-button class="a" [options]="options" [(ngModel)]="a" />
        <fx-select-button class="b" [options]="options" [allowEmpty]="false" [(ngModel)]="b" />
      `,
    })
    class Host {
      options = ['Day', 'Week'];
      a: string | null = null;
      b: string | null = 'Day';
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const q = (cls: string) =>
      Array.from(fixture.nativeElement.querySelectorAll(`.${cls} button`)) as HTMLElement[];
    q('a')[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.a).toBe('Week');
    expect(q('a')[1].getAttribute('aria-pressed')).toBe('true');
    q('a')[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.a).toBeNull();

    q('b')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.b).toBe('Day');
  });

  it('toggles values of an array with multiple', async () => {
    @Component({
      imports: [FxSelectButton, FormsModule],
      template: `<fx-select-button [options]="options" multiple [(ngModel)]="value" />`,
    })
    class Host {
      options = ['Mon', 'Tue', 'Wed'];
      value: string[] = [];
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLElement[];
    buttons[0].click();
    buttons[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.value).toEqual(['Mon', 'Wed']);
    buttons[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.value).toEqual(['Wed']);
  });
});
