import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FxBreadcrumb } from './breadcrumb';
import { FxBreadcrumbItem } from './breadcrumb.types';

@Component({
  imports: [FxBreadcrumb],
  template: `<fx-breadcrumb [home]="home" [model]="model" />`,
})
class Host {
  calls = 0;
  readonly home: FxBreadcrumbItem = { icon: 'pi pi-home', ariaLabel: 'Home', routerLink: '/' };
  readonly model: FxBreadcrumbItem[] = [
    { label: 'Orders', routerLink: ['/orders'] },
    { label: 'Export', command: () => this.calls++ },
    { label: 'Order 42' },
  ];
}

describe('FxBreadcrumb', () => {
  for (const withRouter of [false, true]) {
    it(`marks the last item as current page, renders links and commands (router: ${withRouter})`, async () => {
      TestBed.configureTestingModule({ providers: withRouter ? [provideRouter([])] : [] });
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;

      const current = root.querySelector('[aria-current="page"]')!;
      expect(current.textContent!.trim()).toBe('Order 42');
      expect(current.closest('a, button')).toBeNull();
      expect(root.querySelector('nav')!.getAttribute('aria-label')).toBe('Breadcrumb');

      const links = Array.from(root.querySelectorAll('a'));
      expect(links.map((a) => a.getAttribute('aria-label') ?? a.textContent!.trim())).toEqual([
        'Home',
        'Orders',
      ]);
      expect(links[1].getAttribute('href')).toBe('/orders');

      root.querySelector('button')!.click();
      expect(fixture.componentInstance.calls).toBe(1);
    });
  }
});
