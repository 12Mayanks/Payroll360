import { Injectable } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly ready = this.configure();
  client: SupabaseClient | null = null;

  private async configure(): Promise<void> {
    try {
      const response = await fetch('payroll-config.json', { cache: 'no-store' });
      if (!response.ok) return;
      const config = await response.json();
      if (
        typeof config.SUPABASE_URL !== 'string' ||
        !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$|^http:\/\/(?:localhost|127\.0\.0\.1):\d+\/?$/i.test(
          config.SUPABASE_URL,
        ) ||
        typeof config.SUPABASE_PUBLISHABLE_KEY !== 'string' ||
        !/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.SUPABASE_PUBLISHABLE_KEY) ||
        config.SUPABASE_PUBLISHABLE_KEY.includes('REPLACE_WITH')
      )
        return;
      const { createClient } = await import('@supabase/supabase-js');
      this.client = createClient(config.SUPABASE_URL, config.SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          storage: sessionStorage,
          detectSessionInUrl: false,
          autoRefreshToken: true,
        },
      });
    } catch {
      this.client = null;
    }
  }
}
