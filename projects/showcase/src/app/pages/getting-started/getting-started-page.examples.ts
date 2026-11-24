import { ScCode } from '../../shared';

export const GETTING_STARTED_INSTALL: ScCode = { bash: `npm i @flxg/ui @angular/cdk` };

export const GETTING_STARTED_STYLES: ScCode = {
  css: `@import 'tailwindcss';
@import '@flxg/ui/theme.css';
@source '../node_modules/@flxg/ui';

/* optional: your own tokens */
:root {
  --fx-primary: oklch(0.6 0.15 155);
  --fx-radius: 0.5rem;
}`,
};

export const GETTING_STARTED_CONFIG: ScCode = {
  ts: `bootstrapApplication(App, {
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
  ts: `import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';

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
