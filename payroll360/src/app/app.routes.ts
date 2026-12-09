import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { workspacePages } from './core/config/workspace';
import { AppShell } from './layouts/app-shell/app-shell';
import { ownerGuard, guestGuard } from './core/auth/guards';
import { DraftProtection } from './core/data/company-context';
import { AuthService } from './core/auth/auth';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in | Payroll360',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    component: AppShell,
    canActivate: [ownerGuard],
    canActivateChild: [ownerGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      ...workspacePages.map((page) => ({
        path: page.path,
        title: page.title + ' | Payroll360',
        data: { page },
        canDeactivate: [() => !inject(AuthService).owner() || inject(DraftProtection).allow()],
        loadComponent:
          page.path === 'dashboard'
            ? () => import('./features/dashboard/dashboard').then((m) => m.Dashboard)
            : ['companies', 'employees'].includes(page.path)
              ? () => import('./features/masters/master-page').then((m) => m.MasterPage)
              : () =>
                  import('./shared/components/feature-placeholder').then(
                    (m) => m.FeaturePlaceholder,
                  ),
      })),
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
