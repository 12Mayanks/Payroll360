import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideBuilding,
  LucideCalendarDays,
  LucideChevronDown,
  LucideChevronRight,
  LucideMenu,
  LucideUserRound,
} from '@lucide/angular';
import { WorkspacePage } from '../../core/config/workspace';

import { AuthService } from '../../core/auth/auth';
import { CompanyContextService, DraftProtection } from '../../core/data/company-context';

@Component({
  selector: 'app-workspace-header',
  imports: [
    RouterLink,
    LucideBuilding,
    LucideCalendarDays,
    LucideChevronDown,
    LucideChevronRight,
    LucideMenu,
    LucideUserRound,
  ],
  templateUrl: './header.html',
})
export class WorkspaceHeader {
  readonly auth = inject(AuthService);
  readonly context = inject(CompanyContextService);
  private readonly drafts = inject(DraftProtection);
  readonly query = signal('');
  readonly error = signal('');
  readonly matches = computed(() =>
    this.context
      .companies()
      .filter(
        (c) =>
          c.is_active &&
          (c.company_name + ' ' + c.company_code)
            .toLowerCase()
            .includes(this.query().toLowerCase()),
      ),
  );
  select(id: string | null, picker: HTMLElement) {
    if (this.context.select(id)) {
      this.query.set('');
      picker.hidePopover();
    }
  }
  async logout() {
    if (this.drafts.allow() && !(await this.auth.logout()))
      this.error.set('Sign-out failed. Check your connection and retry.');
  }
  readonly page = input.required<WorkspacePage>();
  readonly menu = output<void>();
  protected readonly month = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());
}
