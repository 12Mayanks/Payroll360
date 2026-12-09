import { signal } from '@angular/core';
import { AuthService } from './core/auth/auth';
import { MasterData } from './core/data/master-data';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { workspacePages } from './core/config/workspace';

describe('Payroll360 workspace', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            settled: async () => 'owner',
            owner: signal({
              id: 'test-owner',
              name: 'Synthetic owner',
              email: 'owner@example.invalid',
            }),
            userId: signal('test-owner'),
            status: signal('owner'),
            epoch: signal(1),
          },
        },
        {
          provide: MasterData,
          useValue: {
            companies: async () => [],
            recentEmployees: async () => [],
            list: async () => ({ rows: [], total: 0 }),
          },
        },
      ],
    }),
  );

  it('opens the global overview and distinguishes unavailable totals from zero', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;
    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(root.querySelector('h1')?.textContent).toContain('Welcome to Payroll360');
    expect(root.querySelectorAll('.stat-value[aria-label="Unavailable"]')).toHaveLength(2);
    expect(root.querySelector('tbody')?.children).toHaveLength(0);
    expect(root.querySelectorAll('.context-control:disabled')).toHaveLength(1);
    expect([...root.querySelectorAll('.action-list a')].map((a) => a.getAttribute('href'))).toEqual(
      ['/companies?action=add', '/employees?action=add', '/excel-import', '/payslips'],
    );
  });

  it('resolves every module and updates its title, active navigation and period context', async () => {
    const harness = await RouterTestingHarness.create();
    for (const page of workspacePages) {
      await harness.navigateByUrl('/' + page.path);
      const root = harness.routeNativeElement!;
      expect(root.querySelector('.breadcrumb strong')?.textContent).toBe(page.title);
      expect(
        root.querySelector('.desktop-sidebar [aria-current="page"]')?.getAttribute('href'),
      ).toBe('/' + page.path);
      expect(document.title).toBe(page.title + ' | Payroll360');
      expect(root.querySelectorAll('.context-control:disabled')).toHaveLength(page.monthly ? 1 : 0);
      if (page.path !== 'dashboard') {
        expect(root.querySelector('h1')?.textContent).toBe(page.title);
        if (page.availability)
          expect(root.querySelector('app-empty-state')?.textContent).toContain(page.availability);
      }
    }
  });

  it('returns unknown addresses to the dashboard', async () => {
    await RouterTestingHarness.create('/unavailable/path');
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('keeps accessible navigation labels when the sidebar collapses', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    const button =
      harness.routeNativeElement!.querySelector<HTMLButtonElement>('.sidebar-footer button')!;
    button.click();
    harness.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Expand sidebar');
    expect(
      harness.routeNativeElement!.querySelector('.compact a[aria-label="Companies"]'),
    ).toBeTruthy();
    button.click();
    harness.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Collapse sidebar');
  });
});
