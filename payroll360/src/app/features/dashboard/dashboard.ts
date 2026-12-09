import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideBuilding,
  LucideCalendarDays,
  LucideChartColumn,
  LucideChevronRight,
  LucideClock,
  LucideDynamicIcon,
  LucideFileSpreadsheet,
  LucideListChecks,
  LucideReceiptText,
  LucideUserRoundPlus,
  LucideUsers,
} from '@lucide/angular';
import { EmptyState } from '../../shared/components/empty-state';
import { PageHeader } from '../../shared/components/page-header';
import { StatCard } from '../../shared/components/stat-card';

import { MasterData } from '../../core/data/master-data';
import { CompanyContextService } from '../../core/data/company-context';
@Component({
  imports: [
    RouterLink,
    PageHeader,
    StatCard,
    EmptyState,
    LucideDynamicIcon,
    LucideChartColumn,
    LucideChevronRight,
    LucideArrowRight,
    LucideCalendarDays,
    LucideListChecks,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly context = inject(CompanyContextService);
  private readonly api = inject(MasterData);
  readonly companies = computed(() =>
    this.context
      .companies()
      .filter((c) => !this.context.selected() || c.id === this.context.selected()?.id),
  );
  readonly recentCompanies = computed(() =>
    [...this.companies()].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
  );
  readonly recent = resource({
    params: () =>
      this.context.ready()
        ? { key: this.context.key(), company: this.context.selected()?.id ?? null }
        : undefined,
    loader: ({ params, abortSignal }) => this.api.recentEmployees(params.company, abortSignal),
  });
  readonly totals = computed(() =>
    !this.context.ready() || this.context.loading() || this.context.error()
      ? [null, null]
      : [
          this.companies().filter((c) => c.is_active).length,
          this.companies().reduce((sum, c) => sum + (c.employees[0]?.count ?? 0), 0),
        ],
  );
  protected readonly stats = [
    {
      label: 'Active companies',
      icon: LucideBuilding,
      tone: 'blue',
      detail: 'In the current selection',
    },
    {
      label: 'Active employees',
      icon: LucideUsers,
      tone: 'teal',
      detail: 'In the current selection',
    },
    {
      label: 'Payslips generated',
      icon: LucideReceiptText,
      tone: 'purple',
      detail: 'Payslips not configured',
    },
    {
      label: 'Pending companies',
      icon: LucideClock,
      tone: 'amber',
      detail: 'Payslips not configured',
    },
  ] as const;
  protected readonly actions = [
    {
      label: 'Add Company',
      path: '/companies',
      icon: LucideBuilding,
      detail: 'Company profile and details',
    },
    {
      label: 'Add Employee',
      path: '/employees',
      icon: LucideUserRoundPlus,
      detail: 'Employee records',
    },
    {
      label: 'Import Salary Data',
      path: '/excel-import',
      icon: LucideFileSpreadsheet,
      detail: 'Monthly Excel workbook',
    },
    {
      label: 'Generate Payslips',
      path: '/payslips',
      icon: LucideReceiptText,
      detail: 'Individual and bulk payslips',
    },
  ];
  protected readonly building = LucideBuilding;
  protected readonly overview = [
    { label: 'Gross earnings', hint: 'Before deductions' },
    { label: 'Total deductions', hint: 'Across salary components' },
    { label: 'Net payable', hint: 'After deductions' },
  ];
}
