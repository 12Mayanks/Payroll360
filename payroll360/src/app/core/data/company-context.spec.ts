import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { AuthService } from '../auth/auth';
import { CompanyContextService, DraftProtection } from './company-context';
import { MasterData, MasterRow } from './master-data';

const owner = signal({ id: 'fixture-owner', name: 'Synthetic', email: '' });
const companies = ['A', 'B'].map((id) => ({
  id,
  company_name: 'Company ' + id,
  company_code: id,
  is_active: true,
  employees: [{ count: 0 }],
}));
function setup(
  list = vi.fn(async (_table: string, _company: string | null) => ({
    rows: [] as MasterRow[],
    total: 0,
  })),
) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes),
      {
        provide: AuthService,
        useValue: {
          owner,
          userId: signal(owner().id),
          epoch: signal(1),
          status: signal('owner'),
          settled: async () => 'owner',
        },
      },
      {
        provide: MasterData,
        useValue: { companies: async () => companies, list, choices: async () => [] },
      },
    ],
  });
  return TestBed.inject(CompanyContextService);
}
describe('Company-scoped employees', () => {
  beforeEach(() => localStorage.clear());
  it('validates the saved preference and protects dirty forms when changing company', async () => {
    localStorage.setItem('payroll360.company.fixture-owner', 'absent');
    const ctx = setup();
    await RouterTestingHarness.create('/employees');
    await vi.waitFor(() => expect(ctx.ready()).toBe(true));
    expect(ctx.selected()).toBeNull();
    expect(localStorage.getItem('payroll360.company.fixture-owner')).toBeNull();
    expect(ctx.select('absent')).toBe(false);
    expect(ctx.select('A')).toBe(true);
    const remove = TestBed.inject(DraftProtection).register(() => false);
    expect(ctx.select('B')).toBe(false);
    expect(ctx.selected()?.id).toBe('A');
    remove();
    expect(ctx.select('B')).toBe(true);
  });
  it('discards a delayed employee list after A to B to A and resets filters', async () => {
    let complete!: (value: { rows: MasterRow[]; total: number }) => void;
    const first = new Promise<{ rows: MasterRow[]; total: number }>(
      (resolve) => (complete = resolve),
    );
    let calls = 0;
    const list = vi.fn(async (_table: string, id: string | null) => {
      if (++calls === 1) return first;
      return { rows: [{ id: 'current', is_active: true, full_name: 'Current ' + id }], total: 1 };
    });
    localStorage.setItem('payroll360.company.fixture-owner', 'A');
    const ctx = setup(list);
    const harness = await RouterTestingHarness.create('/employees');
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(list).toHaveBeenCalled();
    });
    const firstKey = ctx.key();
    ctx.select('B');
    harness.detectChanges();
    await vi.waitFor(() =>
      expect(list).toHaveBeenCalledWith(
        'employees',
        'B',
        expect.objectContaining({ page: 0, search: '' }),
        expect.anything(),
      ),
    );
    ctx.select('A');
    harness.detectChanges();
    expect(ctx.key()).not.toBe(firstKey);
    complete({ rows: [{ id: 'old', is_active: true, full_name: 'Obsolete employee' }], total: 1 });
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Current A');
    expect(harness.routeNativeElement?.textContent).not.toContain('Obsolete employee');
  });
});
