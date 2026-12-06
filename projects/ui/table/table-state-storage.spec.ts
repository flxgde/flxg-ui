import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableLazyLoadEvent, FxTableState } from './table-state';
import { readTableState, writeTableState } from './table-state-storage';

describe('table state storage helpers', () => {
  afterEach(() => sessionStorage.clear());

  it('round-trips a state and ignores invalid content or a broken storage', () => {
    writeTableState(sessionStorage, 'k', { first: 5, sortField: 'a', sortOrder: 1 });
    expect(readTableState(sessionStorage, 'k')).toEqual({ first: 5, sortField: 'a', sortOrder: 1 });

    sessionStorage.setItem('k', '{broken');
    expect(readTableState(sessionStorage, 'k')).toBeUndefined();
    sessionStorage.setItem('k', '[1]');
    expect(readTableState(sessionStorage, 'k')).toBeUndefined();

    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    } as unknown as Storage;
    expect(readTableState(broken, 'k')).toBeUndefined();
    expect(() => writeTableState(broken, 'k', {})).not.toThrow();
    expect(() => writeTableState(undefined, 'k', {})).not.toThrow();
  });
});

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="[]"
    [columns]="[]"
    [(state)]="state"
    lazy
    stateStorage="session"
    [stateKey]="key()"
    (lazyLoad)="events.push($event)"
  />`,
})
class KeyHost {
  readonly key = signal('a');
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly events: FxTableLazyLoadEvent[] = [];
}

describe('FxTable stateKey change', () => {
  afterEach(() => sessionStorage.clear());

  it('restores the state stored under the new key instead of overwriting it', async () => {
    writeTableState(sessionStorage, 'a', { first: 10, rows: 5 });
    writeTableState(sessionStorage, 'b', { first: 20, rows: 5 });
    const fixture = TestBed.createComponent(KeyHost);
    const host = fixture.componentInstance;
    await fixture.whenStable();
    expect(host.state()).toMatchObject({ first: 10 });

    host.events.length = 0;
    host.key.set('b');
    await fixture.whenStable();
    expect(host.state()).toMatchObject({ first: 20 });
    expect(readTableState(sessionStorage, 'b')).toEqual({ first: 20, rows: 5 });
    expect(readTableState(sessionStorage, 'a')).toEqual({ first: 10, rows: 5 });
    expect(host.events).toEqual([{ first: 20, rows: 5 }]);

    // No stored state for the new key: the current state is kept and stored under it.
    host.key.set('c');
    await fixture.whenStable();
    expect(readTableState(sessionStorage, 'c')).toEqual({ first: 20, rows: 5 });
  });
});
