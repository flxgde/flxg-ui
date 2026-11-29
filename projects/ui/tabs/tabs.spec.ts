import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTab } from './tab';
import { FxTabContent } from './tab-content';
import { FxTablist } from './tablist';
import { FxTabpanel } from './tabpanel';
import { FxTabpanels } from './tabpanels';
import { FxTabs } from './tabs';

@Component({
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent],
  template: `
    <fx-tabs [(value)]="value" [selectOnFocus]="selectOnFocus()">
      <fx-tablist>
        <fx-tab value="a">Alpha</fx-tab>
        <fx-tab value="b" disabled>Beta</fx-tab>
        <fx-tab value="c">Gamma</fx-tab>
        <fx-tab value="d">Delta</fx-tab>
      </fx-tablist>
      <fx-tabpanels>
        <fx-tabpanel value="a">Panel A</fx-tabpanel>
        <fx-tabpanel value="b">Panel B</fx-tabpanel>
        <fx-tabpanel value="c">Panel C</fx-tabpanel>
        <fx-tabpanel value="d"
          ><ng-template fxTabContent><i>Lazy D</i></ng-template></fx-tabpanel
        >
      </fx-tabpanels>
    </fx-tabs>
  `,
})
class Host {
  readonly value = signal<string | undefined>('a');
  readonly selectOnFocus = signal(false);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const tab = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]')).find(
      (t) => t.textContent?.trim() === name,
    )!;
  /** The panel is named by its tab (aria-labelledby), like a screen reader finds it. */
  const panel = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]')).find(
      (p) => p.getAttribute('aria-labelledby') === tab(name).id,
    )!;
  const press = async (el: Element, key: string) => {
    // The CDK key manager reads `keyCode`.
    const keyCode = { Enter: 13, End: 35, Home: 36, ArrowLeft: 37, ArrowRight: 39 }[key];
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
  };
  return { fixture, root, tab, panel, press, host: fixture.componentInstance };
}

describe('FxTabs', () => {
  it('selects with click and Enter, shows only the matching panel and updates [(value)]', async () => {
    const { fixture, tab, panel, press, host } = await setup();
    expect(tab('Alpha').getAttribute('aria-selected')).toBe('true');
    expect(panel('Alpha').hidden).toBe(false);
    expect(panel('Gamma').hidden).toBe(true);

    tab('Gamma').click();
    await fixture.whenStable();
    expect(host.value()).toBe('c');
    expect(tab('Gamma').getAttribute('aria-selected')).toBe('true');
    expect(tab('Gamma').getAttribute('aria-controls')).toBe(panel('Gamma').id);
    expect(panel('Gamma').hidden).toBe(false);
    expect(panel('Alpha').hidden).toBe(true);

    tab('Alpha').focus();
    await press(tab('Alpha'), 'Enter');
    expect(host.value()).toBe('a');

    tab('Beta').click();
    await fixture.whenStable();
    expect(host.value()).toBe('a');
    expect(tab('Beta').getAttribute('aria-disabled')).toBe('true');
  });

  it('moves the focus with arrow keys, Home and End without selecting, skipping disabled tabs', async () => {
    const { tab, press, host } = await setup();
    tab('Alpha').focus();
    await press(tab('Alpha'), 'ArrowRight');
    expect(document.activeElement).toBe(tab('Gamma'));
    expect(host.value()).toBe('a');
    await press(tab('Gamma'), 'End');
    expect(document.activeElement).toBe(tab('Delta'));
    await press(tab('Delta'), 'ArrowRight');
    expect(document.activeElement).toBe(tab('Alpha'));
    await press(tab('Alpha'), 'ArrowLeft');
    expect(document.activeElement).toBe(tab('Delta'));
    await press(tab('Delta'), 'Home');
    expect(document.activeElement).toBe(tab('Alpha'));
    expect(host.value()).toBe('a');
    // Roving tabindex: only the selected tab is a tab stop.
    expect(tab('Alpha').tabIndex).toBe(0);
    expect(tab('Gamma').tabIndex).toBe(-1);
  });

  // selectOnFocus is the one input that changes what the arrow keys do, so it needs its own check.
  it('selects the focused tab with selectOnFocus', async () => {
    const { fixture, tab, press, host } = await setup();
    host.selectOnFocus.set(true);
    await fixture.whenStable();
    tab('Alpha').focus();
    await press(tab('Alpha'), 'ArrowRight');
    expect(host.value()).toBe('c');
  });

  it('creates fxTabContent only after its tab was selected', async () => {
    const { fixture, root, tab } = await setup();
    expect(root.textContent).not.toContain('Lazy D');
    tab('Delta').click();
    await fixture.whenStable();
    expect(root.textContent).toContain('Lazy D');
    tab('Alpha').click();
    await fixture.whenStable();
    expect(root.textContent).toContain('Lazy D');
  });

  it('counts a tab as selected once even when its lazy content appears later', async () => {
    @Component({
      imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent],
      template: `
        <fx-tabs [(value)]="value">
          <fx-tablist><fx-tab value="a">Alpha</fx-tab><fx-tab value="b">Beta</fx-tab></fx-tablist>
          <fx-tabpanels>
            <fx-tabpanel value="a">
              @if (loaded()) {
                <ng-template fxTabContent>Late A</ng-template>
              }
            </fx-tabpanel>
            <fx-tabpanel value="b">Panel B</fx-tabpanel>
          </fx-tabpanels>
        </fx-tabs>
      `,
    })
    class Late {
      readonly value = signal<string>('a');
      readonly loaded = signal(false);
    }
    const fixture = TestBed.createComponent(Late);
    await fixture.whenStable();
    fixture.componentInstance.value.set('b');
    await fixture.whenStable();
    fixture.componentInstance.loaded.set(true);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Late A');
  });

  it('makes the first enabled tab the tab stop without a matching or with a disabled selection', async () => {
    const { fixture, tab, host } = await setup();
    host.value.set(undefined);
    await fixture.whenStable();
    expect(tab('Alpha').tabIndex).toBe(0);
    expect(tab('Gamma').tabIndex).toBe(-1);
    expect(tab('Alpha').getAttribute('aria-selected')).toBe('false');

    host.value.set('b'); // disabled
    await fixture.whenStable();
    expect(tab('Alpha').tabIndex).toBe(0);
    expect(tab('Beta').tabIndex).toBe(-1);
  });

  it('gives tabs with similar values different ids that point at their own panels', async () => {
    @Component({
      imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel],
      template: `
        <fx-tabs value="a-b">
          <fx-tablist>
            @for (v of values; track v) {
              <fx-tab [value]="v">{{ label(v) }}</fx-tab>
            }
          </fx-tablist>
          <fx-tabpanels>
            @for (v of values; track v) {
              <fx-tabpanel [value]="v">{{ label(v) }}</fx-tabpanel>
            }
          </fx-tabpanels>
        </fx-tabs>
      `,
    })
    class Ids {
      values = ['ä', 'ö', 'a-b', 'a_b', 1, '1'];
      label = (v: string | number) => `${typeof v}:${v}`;
    }
    const fixture = TestBed.createComponent(Ids);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const tabs = Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    expect(new Set(tabs.map((t) => t.id)).size).toBe(6);
    expect(new Set(panels.map((p) => p.id)).size).toBe(6);
    tabs.forEach((t, i) => {
      expect(panels[i].getAttribute('aria-labelledby')).toBe(t.id);
      expect(t.getAttribute('aria-controls')).toBe(panels[i].id);
    });
  });

  it('keeps nested tab sets apart: lazy content once, outer keys stay on the outer tabs', async () => {
    @Component({
      imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent],
      template: `
        <fx-tabs value="o1">
          <fx-tablist>
            <fx-tab value="o1">Outer one</fx-tab>
            <fx-tab value="o2">Outer two</fx-tab>
          </fx-tablist>
          <fx-tabpanels>
            <fx-tabpanel value="o1">
              <fx-tabs value="i1">
                <fx-tablist>
                  <fx-tab value="i1">Inner one</fx-tab>
                  <fx-tab value="i2">Inner two</fx-tab>
                </fx-tablist>
                <fx-tabpanels>
                  <fx-tabpanel value="i1">Inner panel one</fx-tabpanel>
                  <fx-tabpanel value="i2">
                    <ng-template fxTabContent>Inner lazy</ng-template>
                  </fx-tabpanel>
                </fx-tabpanels>
              </fx-tabs>
            </fx-tabpanel>
            <fx-tabpanel value="o2">Outer panel two</fx-tabpanel>
          </fx-tabpanels>
        </fx-tabs>
      `,
    })
    class Nested {}
    const fixture = TestBed.createComponent(Nested);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const tab = (name: string) =>
      Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]')).find(
        (t) => t.textContent?.trim() === name,
      )!;
    const count = () => (root.textContent?.match(/Inner lazy/g) ?? []).length;
    expect(count()).toBe(0);
    tab('Inner two').click();
    await fixture.whenStable();
    expect(count()).toBe(1);

    // The outer tablist wraps over its own two tabs only.
    tab('Outer one').focus();
    for (const key of ['ArrowRight', 'ArrowRight']) {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, keyCode: 39, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    }
    expect(document.activeElement).toBe(tab('Outer one'));
  });
});
