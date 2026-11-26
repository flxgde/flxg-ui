import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { BLOCK_UI_API } from './block-ui-page.api';
import { BlockUiContentExample } from './examples/content.example';
import { BlockUiPageExample } from './examples/page.example';
import { BlockUiRegionExample } from './examples/region.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, BlockUiRegionExample, BlockUiContentExample, BlockUiPageExample],
  templateUrl: './block-ui-page.html',
})
export default class BlockUiPage {
  protected readonly api = BLOCK_UI_API;
}
