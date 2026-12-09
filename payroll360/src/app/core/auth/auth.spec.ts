import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { Session } from '@supabase/supabase-js';
import { vi } from 'vitest';
import { AuthService } from './auth';
import { SupabaseService } from './supabase';
import { routes } from '../../app.routes';
import { internalPath } from './guards';

const session = { user: { id: 'owner', email: 'owner@example.invalid' } } as Session;
function fixture(
  initial: Session | null,
  profile: { id: string; full_name: string; is_active: boolean } | null,
) {
  let notify: (event: string, session: Session | null) => void = () => {};
  const query = { eq: () => query, maybeSingle: async () => ({ data: profile, error: null }) };
  const client = {
    from: () => ({ select: () => query }),
    auth: {
      onAuthStateChange: (cb: typeof notify) => {
        notify = cb;
        cb('INITIAL_SESSION', initial);
      },
      signInWithPassword: vi.fn(async ({ password }: { password: string }) => {
        if (password !== 'test-password') return { error: { code: 'invalid_credentials' } };
        notify('SIGNED_IN', session);
        return { error: null };
      }),
      signOut: async () => {
        notify('SIGNED_OUT', null);
        return { error: null };
      },
    },
  };
  TestBed.configureTestingModule({
    providers: [{ provide: SupabaseService, useValue: { ready: Promise.resolve(), client } }],
  });
  return {
    auth: TestBed.inject(AuthService),
    emit: (s: Session | null) => notify(s ? 'SIGNED_IN' : 'SIGNED_OUT', s),
    client,
  };
}
const owner = { id: 'owner', full_name: 'Synthetic owner', is_active: true };
describe('Private authentication', () => {
  it('redirects a protected deep link to the configuration-aware login screen', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: SupabaseService, useValue: { ready: Promise.resolve(), client: null } },
      ],
    });
    const harness = await RouterTestingHarness.create('/employees');
    expect(TestBed.inject(Router).url).toContain('/login?next=%2Femployees');
    expect(harness.routeNativeElement?.textContent).toContain('Workspace connection is missing');
    expect(harness.routeNativeElement?.querySelector('.shell')).toBeNull();
  });
  it('restores a session only after verifying the owner', async () => {
    const { auth } = fixture(session, owner);
    expect(auth.status()).toBe('checking');
    expect(await auth.settled()).toBe('owner');
    expect(auth.owner()?.name).toBe(owner.full_name);
  });
  it.each([null, { ...owner, is_active: false }, { ...owner, id: 'another' }])(
    'rejects missing, inactive and mismatched profiles',
    async (profile) => {
      const { auth } = fixture(session, profile);
      expect(await auth.settled()).toBe('denied');
      expect(auth.owner()).toBeNull();
    },
  );
  it('handles invalid credentials, valid login and local logout', async () => {
    const { auth } = fixture(null, owner);
    expect(await auth.settled()).toBe('guest');
    expect(await auth.login('owner@example.invalid', 'wrong')).toContain('incorrect');
    expect(await auth.login('owner@example.invalid', 'test-password')).toBe('');
    expect(auth.status()).toBe('owner');
    expect(await auth.logout()).toBe(true);
    expect(auth.owner()).toBeNull();
    expect(auth.status()).toBe('guest');
  });
  it('clears access on auth identity changes and ignores an obsolete profile check', async () => {
    const { auth, emit } = fixture(session, owner);
    await auth.settled();
    emit({ ...session, user: { ...session.user, id: 'different' } });
    expect(auth.owner()).toBeNull();
    emit(null);
    await new Promise((r) => setTimeout(r, 5));
    expect(auth.status()).toBe('guest');
  });
  it('expires a session when no fresh token arrives', async () => {
    const { auth, emit } = fixture(session, owner);
    await auth.settled();
    emit({ ...session, expires_at: Math.floor(Date.now() / 1000) - 1 });
    await new Promise((r) => setTimeout(r, 5));
    expect(auth.status()).toBe('guest');
  });
  it('restricts return paths to workspace destinations', () => {
    for (const path of ['https://example.invalid', '//example.invalid', '/login', '/employees?x=y'])
      expect(internalPath(path)).toBe('/dashboard');
    expect(internalPath('/employees')).toBe('/employees');
  });
});
