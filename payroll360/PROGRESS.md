# Payroll360 progress

**9 December 2026 · Angular configured for the dedicated Payroll360 project. Hosted schema installation, owner provisioning and live acceptance are pending.**

The owner confirmed project reference `okhxknjtkwhcutppmnkn`, with the Data API enabled, automatic API grants disabled and automatic RLS enabled. The supplied URL and publishable key are in the ignored `.env.local`. After rebuilding, both `public/payroll-config.json` and its production copy matched those two values exactly and contained only those fields. Git ignores all three files.

With this configuration, `npm run build` passed and `npm test -- --watch=false` passed all 15 tests across three suites. The Phase 2 migration and ownership verification script also passed again in a fresh local PGlite database. Hosted sign-in and hosted policy enforcement remain unverified.

## Delivered

The Phase 1 shell, navigation, lazy modules, design tokens and dashboard layout remain the foundation. Phase 2 adds password sign-in, session restoration and expiry, an explicit active-owner check, guest/protected guards, safe return routes, name/email profile display and logout. The SDK stores the session in the current tab's session storage. A separate owner-scoped local preference holds only the selected company ID.

Companies, principal employers, custom employee categories and employees support creation, details, editing, deactivation and reactivation. Company details contain the two related directories. Employee lists use scoped server search, filters and pagination and omit statutory identifiers. Editors preserve text IDs, validate dates, guard dirty forms and report rejected writes. Archived companies remain accessible through the global company directory. All Companies or an explicitly selected active company controls dashboard totals, recent records and scoped screens. Changing context discards pending old-scope responses, filters and detail selections. Payroll modules remain placeholders.

The database migration defines six tables, explicit column grants, RLS and trigger-generated audit records. profiles allows one active consultant. companies.owner_id defaults to auth.uid(). A child belongs to one company and composite foreign keys enforce assignments. The browser has read access to its authorised rows and limited master writes. Profile provisioning and audit changes have no client write grants. See DATABASE-SCHEMA.md for the full contract.

## Verification

| Layer | Evidence |
| --- | --- |
| Angular | Production build passed. Application and spec TypeScript checks passed. All 15 tests across 3 suites passed. Foundation tests adapted to authenticated navigation. Auth and company-context tests cover restoration, denied/inactive identities, missing configuration, redirects, expiry, invalid saved scope, dirty-editor protection and stale A → B → A requests. |
| Database | Both migration and rollback-only verification script executed on a disposable PGlite PostgreSQL engine with Supabase-compatible auth.uid(), auth.users, anon and authenticated roles. Verified table and column grants, active owner uniqueness, automatic owner assignment, legitimate writes, duplicate codes, same-company assignments, denied cross-company assignments and transfers, immutable audit rows and access after owner deactivation. |
| Browser | Headless Chrome with the production bundle, real Supabase JS client and intercepted synthetic Auth/Data API responses exercised login, restore, company/employee forms, related masters, switching, employee activation, real-query dashboard bindings and logout. No console or runtime errors observed. Dashboard, company and employee screens had no document-level overflow at 360, 390, 768, 1024, 1440 and 1920px. Missing-configuration sign-in layout also checked on mobile, tablet and desktop. |
| Tooling | No lint target configured. The final Git diff whitespace check passed. Only the app SDK was added to package.json. Test-only browser and PostgreSQL tooling was installed under ignored scratch directories. |

## Files and dependencies

- Added .env.example, scripts/configure.mjs and SUPABASE-SETUP.md. Updated package.json, package-lock.json and .gitignore. The sole new application dependency is @supabase/supabase-js 2.120.0. Angular 22.3.2 and TypeScript 6.0.3 were retained.
- Added src/app/core/auth/{supabase,auth,guards}.ts and auth.spec.ts, src/app/core/data/{master-data,company-context}.ts and company-context.spec.ts, and src/app/features/auth/login.{ts,html}.
- Added src/app/features/masters/{fields,master-page,directory,record-editor}.ts, directory.html and record-editor.html, plus src/styles/_masters.scss.
- Updated app.routes.ts, app.spec.ts, core/config/workspace.ts, the app-shell and header templates/components, dashboard templates/component and src/styles.scss.
- Added supabase/migrations/202612090001_owner_workspace.sql and supabase/tests/owner_workspace.sql. Revised AGENTS.md, REQUIREMENTS.md, DESIGN-SYSTEM.md, DATABASE-SCHEMA.md, PAYROLL-RULES.md, ROADMAP.md and this tracker.

## Outstanding and next task

GitHub's anonymous repository metadata reported **public**. Make the repository private before operational use. No changes were pushed or deployed. The Git parent also contains other projects; scope review and staging to Payroll360.

Follow SUPABASE-SETUP.md in the dedicated project. Verify dashboard Auth settings, manually apply `supabase/migrations/202612090001_owner_workspace.sql`, provision the single consultant and test sign-in and company-scoped operations against the actual Auth and Data API services. Check password recovery and perform consultant acceptance using synthetic companies and employees before entering real information.

After Phase 2 acceptance, the next scheduled development phase is the minimum wage master and dynamic salary configurations. That work requires explicit approval, consultant-confirmed classifications and effective dates.
