import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxBlockUi } from './block-ui';

describe('FxBlockUi', () => {
  it('makes the region inert and busy while blocked', async () => {
    @Component({
      imports: [FxBlockUi],
      template: `<fx-block-ui [blocked]="blocked()"><button>Save</button></fx-block-ui>`,
    })
    class Host {
      readonly blocked = signal(true);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const content = () => fixture.nativeElement.querySelector('button').parentElement;

    expect(content().hasAttribute('inert')).toBe(true);
    expect(content().getAttribute('aria-busy')).toBe('true');

    fixture.componentInstance.blocked.set(false);
    await fixture.whenStable();
    expect(content().hasAttribute('inert')).toBe(false);
    expect(content().hasAttribute('aria-busy')).toBe(false);
  });

  it('covers the page with an overlay in fullScreen mode and removes it again', async () => {
    @Component({
      imports: [FxBlockUi],
      template: `<fx-block-ui fullScreen [blocked]="blocked()" />`,
    })
    class Host {
      readonly blocked = signal(true);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const mask = () => document.querySelector('.cdk-overlay-container fx-spinner');

    expect(mask()).not.toBeNull();
    fixture.componentInstance.blocked.set(false);
    await fixture.whenStable();
    expect(mask()).toBeNull();
  });
});
