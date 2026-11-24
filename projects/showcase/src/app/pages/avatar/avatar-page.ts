import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxAvatar } from '@flxg/ui/avatar';
import { SC_DOC } from '../../shared';
import { AVATAR_API, AVATAR_CODE } from './avatar-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxAvatar],
  templateUrl: './avatar-page.html',
})
export default class AvatarPage {
  protected readonly sizes = ['sm', 'md', 'lg', 'xl'] as const;

  protected readonly code = AVATAR_CODE;
  protected readonly api = AVATAR_API;
}
