import { Component } from '@angular/core';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-inline',
  imports: [TagModule],
  template: `
    <p-tag severity="warning" value="a" />
    <p-tag *ngIf="shown" severity="error" value="b"></p-tag>
  `,
})
export class Inline {}

@Component({ selector: 'app-oneline', imports: [TagModule], template: '<p-tag severity="help" />' })
export class OneLine {}
