import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { WorkspacePage } from '../../core/config/workspace';
import { EmptyState } from './empty-state';
import { PageHeader } from './page-header';

@Component({
  imports: [PageHeader, EmptyState, RouterLink],
  template: `<app-page-header [heading]="page.title" [description]="page.description" />
    <section class="panel placeholder">
      <app-empty-state
        [icon]="page.icon"
        heading="Available in a later phase"
        [description]="page.availability"
        ><a routerLink="/dashboard" class="button">Back to dashboard</a>
      </app-empty-state>
    </section>`,
})
export class FeaturePlaceholder {
  protected readonly page: WorkspacePage = inject(ActivatedRoute).snapshot.data['page'];
}
