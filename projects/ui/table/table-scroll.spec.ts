import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';

interface Row {
  id: number;
}

@Component({
  imports: [FxTable],
  template: `<fx-table [value]="rows" [columns]="columns" scrollHeight="200px" virtualScroll />`,
})
class VirtualHost {
  readonly rows: Row[] = Array.from({ length: 1000 }, (_, id) => ({ id }));
  readonly columns: FxTableColumn<Row>[] = [{ field: 'id', header: 'Id' }];
}

@Component({
  imports: [FxTable],
  template: `<fx-table [value]="rows" [columns]="columns" scrollHeight="200px" />`,
})
class ScrollHost extends VirtualHost {}

describe('FxTable scrolling', () => {
  it('renders a virtual scroll viewport with the header and not all 1000 rows', async () => {
    const fixture = TestBed.createComponent(VirtualHost);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('cdk-virtual-scroll-viewport')).not.toBeNull();
    expect(root.querySelector('[role=columnheader]')!.textContent).toContain('Id');
    // jsdom has no layout (the viewport measures 0 px), so only an upper bound can be asserted
    const cells = root.querySelectorAll('[role=cell]').length;
    expect(cells).toBeGreaterThan(0);
    expect(cells).toBeLessThan(1000);
  });

  it('shows all rows without virtualScroll', async () => {
    const fixture = TestBed.createComponent(ScrollHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('cdk-virtual-scroll-viewport')).toBeNull();
    expect(root.querySelectorAll('[role=cell]').length).toBe(1000);
  });
});
