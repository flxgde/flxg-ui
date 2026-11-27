import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxPanel } from './panel';

describe('FxPanel', () => {
  it('collapses with correct aria state and makes hidden content inert', async () => {
    @Component({
      imports: [FxPanel],
      template: `<fx-panel header="Title" toggleable [(collapsed)]="collapsed">Body</fx-panel>`,
    })
    class Host {
      readonly collapsed = signal(false);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const region: HTMLElement = fixture.nativeElement.querySelector(
      '#' + button.getAttribute('aria-controls'),
    );
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(region.hasAttribute('inert')).toBe(false);

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(region.hasAttribute('inert')).toBe(true);
  });

  it('renders the projected header on a panel without toggle, and header text as fallback', async () => {
    @Component({
      imports: [FxPanel],
      template: `
        <fx-panel><span fxPanelHeader>Projected</span>Body</fx-panel>
        <fx-panel header="Plain">Body</fx-panel>
      `,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const panels: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('fx-panel')];
    expect(panels[0].textContent).toContain('Projected');
    expect(panels[1].textContent).toContain('Plain');
  });
});
