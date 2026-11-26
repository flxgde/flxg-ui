import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { AVATAR_API } from './avatar-page.api';
import { AvatarBasicExample } from './examples/basic.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, AvatarBasicExample],
  templateUrl: './avatar-page.html',
})
export default class AvatarPage {
  protected readonly api = AVATAR_API;
}
