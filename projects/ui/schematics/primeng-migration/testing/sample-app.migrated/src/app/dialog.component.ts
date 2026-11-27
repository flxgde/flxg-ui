import { Component } from '@angular/core';
import { FxTag } from '@flxg/ui/tag';

@Component({
  selector: 'app-inline',
  imports: [FxTag],
  template: `
    <fx-tag severity="warn" value="a" />
    <fx-tag *ngIf="shown" severity="danger" value="b"></fx-tag>
  `,
})
export class Inline {}

@Component({ selector: 'app-oneline', imports: [FxTag], template: '<!-- TODO(flxg-migration): `help` and `contrast` have no equivalent: use `secondary` or override a token. --><fx-tag severity="help" />' })
export class OneLine {}
