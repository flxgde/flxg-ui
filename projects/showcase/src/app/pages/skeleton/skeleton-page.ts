import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { SKELETON_API } from './skeleton-page.api';
import { SkeletonBasicExample } from './examples/basic.example';
import { SkeletonCardExample } from './examples/card.example';
import { SkeletonRowsExample } from './examples/rows.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, SkeletonBasicExample, SkeletonCardExample, SkeletonRowsExample],
  templateUrl: './skeleton-page.html',
})
export default class SkeletonPage {
  protected readonly api = SKELETON_API;
}
