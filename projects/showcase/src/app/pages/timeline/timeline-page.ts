import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TimelineAlignmentExample } from './examples/alignment.example';
import { TimelineBasicExample } from './examples/basic.example';
import { TimelineHorizontalExample } from './examples/horizontal.example';
import { TimelineMarkersExample } from './examples/markers.example';
import { TimelineOppositeExample } from './examples/opposite.example';
import { TIMELINE_API } from './timeline-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TimelineBasicExample,
    TimelineAlignmentExample,
    TimelineOppositeExample,
    TimelineMarkersExample,
    TimelineHorizontalExample,
  ],
  templateUrl: './timeline-page.html',
})
export default class TimelinePage {
  protected readonly api = TIMELINE_API;
}
