import { Injectable, computed, inject, signal } from '@angular/core';
import { BehaviorSubject, filter, firstValueFrom } from 'rxjs';
import type { Session } from '@supabase/supabase-js';
import { SupabaseService } from './supabase';

export type Access = 'checking' | 'owner' | 'guest' | 'denied' | 'unconfigured' | 'unavailable';
export interface Owner {
  id: string;
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly backend = inject(SupabaseService);
  private readonly access = new BehaviorSubject<Access>('checking');
  readonly status = signal<Access>('checking');
  readonly owner = signal<Owner | null>(null);
  readonly userId = computed(() => this.owner()?.id ?? null);
  readonly epoch = signal(0);
  private generation = 0;
  private expiry?: ReturnType<typeof setTimeout>;
  private identity: string | null = null;

  constructor() {
    void this.start();
  }

  private async start() {
    await this.backend.ready;
    if (!this.backend.client) {
      this.setAccess('unconfigured');
      return;
    }
    // INITIAL_SESSION is delivered for both a restored session and an empty one.
    this.backend.client.auth.onAuthStateChange((_event, session) => this.accept(session));
  }

  private setAccess(status: Access) {
    this.status.set(status);
    this.access.next(status);
  }

  private accept(session: Session | null) {
    const version = ++this.generation;
    if ((session?.user.id ?? null) !== this.identity) this.epoch.update((n) => n + 1);
    clearTimeout(this.expiry);
    if (!session) {
      this.identity = null;
      this.owner.set(null);
      this.setAccess('guest');
      return;
    }
    if (session.user.id !== this.identity || !this.owner()) {
      this.owner.set(null);
      this.setAccess('checking');
    }
    this.identity = session.user.id;
    if (session.expires_at) {
      this.expiry = setTimeout(
        () => {
          if (version === this.generation) this.accept(null);
        },
        Math.max(0, session.expires_at * 1000 - Date.now()),
      );
    }
    // Leave the Auth callback before issuing a Data API request (the SDK holds its auth lock).
    setTimeout(() => {
      if (version === this.generation) void this.verify(session, version);
    }, 0);
  }

  private async verify(session: Session, version: number) {
    try {
      const { data, error } = await this.backend
        .client!.from('profiles')
        .select('id,full_name,is_active')
        .eq('id', session.user.id)
        .eq('is_active', true)
        .maybeSingle();
      if (version !== this.generation) return;
      if (error) throw error;
      if (!data?.is_active || data.id !== session.user.id) {
        this.owner.set(null);
        this.setAccess('denied');
        return;
      }
      if (
        this.owner()?.id !== data.id ||
        this.owner()?.name !== data.full_name ||
        this.owner()?.email !== session.user.email
      ) {
        this.owner.set({ id: data.id, name: data.full_name, email: session.user.email ?? '' });
      }
      this.setAccess('owner');
    } catch {
      if (version === this.generation) {
        this.owner.set(null);
        this.setAccess('unavailable');
      }
    }
  }

  settled(): Promise<Access> {
    return firstValueFrom(this.access.pipe(filter((s) => s !== 'checking')));
  }

  async login(email: string, password: string): Promise<string> {
    if (!this.backend.client) return 'Configure the Payroll360 connection before signing in.';
    try {
      const { error } = await this.backend.client.auth.signInWithPassword({ email, password });
      if (error)
        return error.code === 'invalid_credentials'
          ? 'The email address or password is incorrect.'
          : 'Sign-in failed. Check your connection and try again.';
      await this.settled();
      return '';
    } catch {
      return 'Unable to reach the sign-in service. Try again.';
    }
  }

  async logout(): Promise<boolean> {
    try {
      const result = await this.backend.client?.auth.signOut({ scope: 'local' });
      if (result?.error) return false;
      this.accept(null);
      return true;
    } catch {
      return false;
    }
  }
}
