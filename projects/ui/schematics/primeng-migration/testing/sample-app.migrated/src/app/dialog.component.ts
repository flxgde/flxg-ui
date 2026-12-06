import { Component } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';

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

@Component({ selector: 'app-quoted', imports: [FxTag], template: `<!-- TODO(flxg-migration): 'help' and 'contrast' have no equivalent: use 'secondary' or override a token. --><fx-tag severity="help" />` })
export class Quoted {}

// TODO(flxg-migration): This inline template contains `${}` substitutions and was not migrated; migrate it by hand (docs/MIGRATION.md).
@Component({
  selector: 'app-substitution',
  imports: [FxTag],
  template: `<p-tag [value]="'${label}'" severity="error" />`,
})
export class Substitution {}

// TODO(flxg-migration): This `templateUrl` points outside the migrated path or is not an .html file; migrate that template by hand (docs/MIGRATION.md).
@Component({ selector: 'app-external', templateUrl: '../../shared/external.html' })
export class External {}
