import { existsSync, writeFileSync } from 'node:fs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const { SUPABASE_URL = '', SUPABASE_PUBLISHABLE_KEY = '' } = process.env;
if (SUPABASE_PUBLISHABLE_KEY && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(SUPABASE_PUBLISHABLE_KEY)) {
  throw new Error('Expected a Supabase publishable key. Check the Payroll360 configuration.');
}
if (
  SUPABASE_URL &&
  !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$|^http:\/\/(?:localhost|127\.0\.0\.1):\d+\/?$/i.test(
    SUPABASE_URL,
  )
) {
  throw new Error('Use the dedicated project URL or a loopback development URL.');
}
writeFileSync(
  'public/payroll-config.json',
  JSON.stringify({ SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY }),
);
