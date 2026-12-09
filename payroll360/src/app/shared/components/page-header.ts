import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `<div class="page-heading">
    <div>
      <h1>{{ heading() }}</h1>
      <p>{{ description() }}</p>
    </div>
    <ng-content />
  </div>`,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
