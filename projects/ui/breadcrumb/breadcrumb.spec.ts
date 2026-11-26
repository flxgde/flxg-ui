import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FxBreadcrumb } from './breadcrumb';
import { FxBreadcrumbItem } from './breadcrumb.types';

@Component({ template: '' })
class Page {}

@Component({
  imports: [FxBreadcrumb],
  template: `<fx-breadcrumb [home]="home" [model]="model" />`,
})
class Host {
  calls = 0;
  readonly home: FxBreadcrumbItem = { icon: 'pi pi-home', ariaLabel: 'Home', routerLink: '/' };
  readonly model: FxBreadcrumbItem[] = [
    { label: 'Orders', routerLink: ['/orders'] },
    { icon: 'pi pi-download', ariaLabel: 'Export', command: () => this.calls++ },
    { label: 'Archive', routerLink: '/archive', disabled: true },
    { label: 'Order 42' },
  ];
}

describe('FxBreadcrumb', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'orders', component: Page }])],
    });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('marks the last item as current page and labels the navigation', async () => {
    const { root } = await setup();
    const current = root.querySelector('[aria-current="page"]')!;
    expect(current.textContent!.trim()).toBe('Order 42');
    expect(current.closest('a, button')).toBeNull();
    expect(root.querySelector('nav')!.getAttribute('aria-label')).toBe('Breadcrumb');
  });

  it('navigates with router links', async () => {
    const { fixture, root } = await setup();
    const link = Array.from(root.querySelectorAll('a')).find(
      (a) => a.textContent!.trim() === 'Orders',
    )!;
    link.click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/orders');
  });

  it('gives icon-only items an accessible name; commands are buttons', async () => {
    const { fixture, root } = await setup();
    expect(root.querySelector('a[aria-label="Home"]')).not.toBeNull();
    const button = root.querySelector<HTMLButtonElement>('button[aria-label="Export"]')!;
    button.click();
    expect(fixture.componentInstance.calls).toBe(1);
  });

  it('renders disabled items as neither link nor button', async () => {
    const { root } = await setup();
    const archive = Array.from(root.querySelectorAll('li')).find((li) =>
      li.textContent!.includes('Archive'),
    )!;
    expect(archive.querySelector('a, button')).toBeNull();
  });
});
