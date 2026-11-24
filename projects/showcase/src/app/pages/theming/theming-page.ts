import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { ThemeSample } from './theme-sample';
import { THEMING_COLOR_TOKENS, THEMING_CODE } from './theming-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, ThemeSample],
  templateUrl: './theming-page.html',
})
export default class ThemingPage {
  protected readonly colorTokens = THEMING_COLOR_TOKENS;

  protected readonly code = THEMING_CODE;
}
