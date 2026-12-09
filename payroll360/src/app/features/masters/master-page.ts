import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyContextService } from '../../core/data/company-context';
import { Directory } from './directory';
import { PageHeader } from '../../shared/components/page-header';
import { WorkspacePage } from '../../core/config/workspace';

@Component({
  imports: [Directory, PageHeader],
  template: ` <app-page-header [heading]="page.title" [description]="page.description" />
    @for (scope of [context.key()]; track scope) {
      @if (context.error()) {
        <p role="alert">
          Could not load your companies.
          <button class="button" (click)="context.refresh()">Retry</button>
        </p>
      } @else if (!context.ready()) {
        <p role="status">Loading companies…</p>
      } @else if (page.path === 'companies') {
        <app-directory
          table="companies"
          [company]="context.selected()?.id ?? null"
          [addOnOpen]="add()" (addOpened)="consumeAdd()"
        />
      } @else if (context.selected(); as company) {
        <app-directory table="employees" [company]="company.id" [addOnOpen]="add()" (addOpened)="consumeAdd()" />
      } @else {
        <section class="panel empty-state">
          <h2>Select a company</h2>
          <p>Choose an active company in the header to manage employees.</p>
        </section>
      }
    }`,
})
export class MasterPage {
  private readonly route = inject(ActivatedRoute);
  readonly context = inject(CompanyContextService);
  readonly page: WorkspacePage = this.route.snapshot.data['page'];
  private readonly router = inject(Router);
  readonly add = signal(this.route.snapshot.queryParamMap.get('action') === 'add');
  consumeAdd() {
    this.add.set(false);
    void this.router.navigate([], {relativeTo:this.route,queryParams:{action:null},queryParamsHandling:'merge',replaceUrl:true});
  }
}
