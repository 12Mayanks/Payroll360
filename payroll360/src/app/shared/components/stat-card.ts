import { Component, input } from '@angular/core';
import { LucideDynamicIcon, type LucideIcon } from '@lucide/angular';

@Component({
  selector: 'app-stat-card',
  imports: [LucideDynamicIcon],
  template: `<article class="stat-card">
    <div class="stat-top">
      <h2>{{ label() }}</h2>
      <span class="icon-tile" [attr.data-tone]="tone()"><svg [lucideIcon]="icon()" /></span>
    </div>
    <strong class="stat-value" [attr.aria-label]="value() === null ? 'Unavailable' : null">{{
      value() ?? '—'
    }}</strong>
    <p>{{ detail() }}</p>
  </article>`,
})
export class StatCard {
  readonly value = input<number | null>(null);
  readonly label = input.required<string>();
  readonly icon = input.required<LucideIcon>();
  readonly tone = input.required<'blue' | 'teal' | 'purple' | 'amber'>();
  readonly detail = input.required<string>();
}
