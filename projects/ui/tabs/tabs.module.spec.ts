import { Component, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FX_TABS, FxTabsModule } from './tabs.module';

const TEMPLATE = `
  <fx-tabs value="b">
    <fx-tablist>
      <fx-tab value="a">Alpha</fx-tab>
      <fx-tab value="b">Beta</fx-tab>
    </fx-tablist>
    <fx-tabpanels>
      <fx-tabpanel value="a">Panel A</fx-tabpanel>
      <fx-tabpanel value="b"><ng-template fxTabContent>Panel B</ng-template></fx-tabpanel>
    </fx-tabpanels>
  </fx-tabs>
`;

@Component({ imports: [FX_TABS], template: TEMPLATE })
class ArrayHost {}

@Component({ imports: [FxTabsModule], template: TEMPLATE })
class ModuleHost {}

describe('Tabs bundle', () => {
  it.each<[string, Type<unknown>]>([
    ['FX_TABS array', ArrayHost],
    ['FxTabsModule', ModuleHost],
  ])('%s makes every tabs selector usable', async (_name, host) => {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('[role="tab"]')).toHaveLength(2);
    expect(root.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toContain('Beta');
    expect(root.textContent).toContain('Panel B');
  });
});
