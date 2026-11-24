import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScDemo } from './demo';

describe('ScDemo', () => {
  it('shows either the preview or one highlighted code tab per language', async () => {
    @Component({
      imports: [ScDemo],
      template: `<sc-demo title="Demo" [code]="{ ts: 'const a = 1;', html: '<b>hi</b>' }"
        ><i>live</i></sc-demo
      >`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const tabs = () => [...el.querySelectorAll<HTMLButtonElement>('[role=tab]')];
    const preview = () => el.querySelector('i')!.closest<HTMLElement>('[hidden], div')!;

    expect(tabs().map((t) => t.textContent?.trim())).toEqual(['Preview', 'HTML', 'TS']);
    expect(preview().hidden).toBe(false);
    expect(el.querySelector('sc-code-block')).toBeNull();

    tabs()[2].click();
    await fixture.whenStable();
    expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
    expect(preview().hidden).toBe(true);
    await vi.waitFor(() => expect(el.querySelector('sc-code-block .shiki')).not.toBeNull(), {
      timeout: 5000,
    });
    expect(el.querySelector('sc-code-block')!.textContent).toContain('const a = 1;');
  });
});
