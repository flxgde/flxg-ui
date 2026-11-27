import { Component } from '@angular/core';
import type { MenuItem, SelectItem } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';

export const deps = { TagModule };
export { TableModule };

export function shadowed(TagModule: number): number {
  return TagModule + 1;
}

@Component({
  selector: 'app-edge-cases',
  imports: [
    ToastModule, // keep me
    TagModule,
  ],
  template: '',
})
export class EdgeCases {
  items: MenuItem[] = [];
  options: SelectItem[] = [];
}

@Component({ selector: 'app-toast-only', imports: [ToastModule,], template: '' })
export class ToastOnly {}
