import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxAvatar } from '@flxgde/ui/avatar';

@Component({
  selector: 'sc-avatar-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxAvatar],
  template: `
    <div class="flex flex-wrap items-center gap-3">
      @for (s of sizes; track s) {
        <fx-avatar label="AL" [size]="s" />
      }
      @for (s of sizes; track s) {
        <fx-avatar label="AL" shape="circle" [size]="s" />
      }
      <fx-avatar>
        <svg class="size-1/2" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="5" r="3" />
          <path d="M2 14c0-3 2.7-5 6-5s6 2 6 5z" />
        </svg>
      </fx-avatar>
      <fx-avatar image="/this-image-does-not-exist.png" label="FB" shape="circle" size="lg" />
    </div>
  `,
})
export class AvatarBasicExample {
  protected readonly sizes = ['sm', 'md', 'lg', 'xl'] as const;
}
