import { ApplicationConfig } from '@angular/core';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { provideFxUi } from '@flxgde/ui';

export const appConfig: ApplicationConfig = {
  // TODO(flxg-migration): Remove `providePrimeNG` and the `primeng/config` import once no `primeng/*` import is left.
  providers: [providePrimeNG({ theme: { preset: Aura } }), provideFxUi()],
};
