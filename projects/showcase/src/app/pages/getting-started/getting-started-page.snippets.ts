import { ScCode } from '../../shared';

export const GETTING_STARTED_INSTALL: ScCode = { bash: `npm i @flxgde/ui @angular/cdk` };

export const GETTING_STARTED_STYLES: ScCode = {
  css: `@import 'tailwindcss';
@import '@flxgde/ui/theme.css';
@import '@flxgde/ui/themes/relief.css'; /* optional preset (soft.css, sharp.css); activate with <html data-fx-theme="relief"> */
@source '../node_modules/@flxgde/ui';
@source not '../node_modules/@flxgde/ui/resources';

/* optional: your own tokens */
:root {
  --fx-primary: oklch(0.6 0.15 155);
  --fx-primary-contrast: oklch(1 0 0); /* text on the primary color */
  --fx-radius: 0.5rem;
}`,
};

export const GETTING_STARTED_CONFIG: ScCode = {
  ts: `import { bootstrapApplication } from '@angular/platform-browser';
import { provideFxUi } from '@flxgde/ui';
import { App } from './app/app';

bootstrapApplication(App, {
  providers: [
    provideFxUi({
      size: 'md',
      locale: 'de-DE',
      // localize built-in texts (screen reader labels, default buttons)
      labels: { loading: 'Lädt', close: 'Schließen', accept: 'OK', reject: 'Abbrechen' },
      toast: { position: 'bottom-right' },
    }),
  ],
});`,
};

export const GETTING_STARTED_USAGE: ScCode = {
  ts: `import { Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';

@Component({
  imports: [FxButton, FxCheckbox],
  template: \`
    <fx-checkbox [(value)]="accepted">Accept terms</fx-checkbox>
    <button fxButton [disabled]="!accepted()">Continue</button>
  \`,
})
export class Signup {
  accepted = signal(false);
}`,
};
