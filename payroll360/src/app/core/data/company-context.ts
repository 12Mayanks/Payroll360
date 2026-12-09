import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { AuthService } from '../auth/auth';
import { CompanySummary, MasterData } from './master-data';

@Injectable({ providedIn: 'root' })
export class DraftProtection {
  private check: (() => boolean) | null = null;
  register(check: () => boolean) {
    this.check = check;
    return () => {
      if (this.check === check) this.check = null;
    };
  }
  allow() {
    return !this.check || this.check();
  }
}

@Injectable({ providedIn: 'root' })
export class CompanyContextService {
  private readonly auth = inject(AuthService);
  private readonly api = inject(MasterData);
  private readonly drafts = inject(DraftProtection);
  private readonly loaded = signal<{ session: number; rows: CompanySummary[] } | null>(null);
  private readonly choice = signal<string | null>(null);
  private readonly revision = signal(0);
  private request = 0;
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly ready = computed(
    () => !!this.auth.owner() && this.loaded()?.session === this.auth.epoch(),
  );
  readonly companies = computed(() =>
    this.auth.owner() && this.loaded()?.session === this.auth.epoch() ? this.loaded()!.rows : [],
  );
  readonly selected = computed(
    () => this.companies().find((c) => c.id === this.choice() && c.is_active) ?? null,
  );
  readonly key = computed(() =>
    [this.auth.epoch(), this.revision(), this.selected()?.id ?? 'all'].join('/'),
  );

  constructor() {
    effect(() => {
      const id = this.auth.userId(),
        session = this.auth.epoch();
      untracked(() => {
        ++this.request;
        this.loaded.set(null);
        this.choice.set(null);
        this.error.set(false);
        this.loading.set(false);
        if (id) void this.load(id, session, true);
      });
    });
  }

  async refresh() {
    const id = this.auth.userId();
    if (id) await this.load(id, this.auth.epoch(), false);
  }
  private async load(id: string, session: number, restore: boolean) {
    const ticket = ++this.request;
    this.loading.set(true);
    this.error.set(false);
    try {
      const rows = await this.api.companies();
      if (ticket !== this.request || session !== this.auth.epoch() || id !== this.auth.userId())
        return;
      let preference = this.choice();
      if (restore) {
        try {
          preference = localStorage.getItem('payroll360.company.' + id);
        } catch {
          /* Storage is optional. */
        }
      }
      const valid = rows.find((c) => c.is_active && c.id === preference)?.id ?? null;
      this.choice.set(valid);
      this.loaded.set({ session, rows });
      if (preference !== valid) this.persist(id, valid);
    } catch {
      if (ticket === this.request) {
        this.error.set(true);
        this.loaded.set(null);
      }
    } finally {
      if (ticket === this.request) this.loading.set(false);
    }
  }
  select(id: string | null): boolean {
    if (id && !this.companies().some((c) => c.id === id && c.is_active)) return false;
    if (id === this.selected()?.id || (!id && !this.selected())) return true;
    if (!this.drafts.allow()) return false;
    this.revision.update((v) => v + 1);
    this.choice.set(id);
    const owner = this.auth.userId();
    if (owner) this.persist(owner, id);
    return true;
  }
  private persist(owner: string, id: string | null) {
    try {
      if (id) localStorage.setItem('payroll360.company.' + owner, id);
      else localStorage.removeItem('payroll360.company.' + owner);
    } catch {
      /* Continue without persistence. */
    }
  }
}
