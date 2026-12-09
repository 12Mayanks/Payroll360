import { Component, input } from '@angular/core';
import { LucideDynamicIcon, type LucideIcon } from '@lucide/angular';

@Component({
  selector: 'app-empty-state',
  imports: [LucideDynamicIcon],
  template: `<div class="empty-state">
    <span class="empty-icon"><svg [lucideIcon]="icon()" /></span> <strong>{{ heading() }}</strong>
    <p>{{ description() }}</p>
    <ng-content />
  </div>`,
})
export class EmptyState {
  readonly icon = input.required<LucideIcon>();
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
