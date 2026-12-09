# Set up the private Payroll360 workspace

Use a dedicated Supabase project. The Angular build can run without credentials and will show a configuration message at sign-in. Keep a separate, disposable development database for verification. The repository was publicly readable during Phase 2 verification. In GitHub repository Settings, use the visibility controls to make it private before operational use.

## 1. Confirm the dedicated project and configure Auth

1. The owner has created **payroll360**. Its project reference is `okhxknjtkwhcutppmnkn` and its URL is `https://okhxknjtkwhcutppmnkn.supabase.co`. Confirm this reference in the dashboard before running SQL.
2. The owner confirmed that the Data API is enabled, automatic API grants are disabled and automatic RLS is enabled. The migration explicitly grants the required table and column privileges and enables RLS on all six tables.
3. Use the project's publishable key for Angular. Keep administrative credentials outside the application.
4. Under Authentication, enable the email/password provider, disable new user sign-ups, disable anonymous sign-ins and leave social/phone providers disabled. Under URL Configuration use http://localhost:4200 as the local Site URL and allow the exact local app URL if needed. Restrict future URLs to known deployment origins. This application signs in using a password and does not consume recovery or magic-link redirects.

Supabase documents how Data API grants and policies work together and how password sign-in is configured. [Data API security](https://supabase.com/docs/guides/api/securing-your-api) · [Password authentication](https://supabase.com/docs/guides/auth/passwords)

## 2. Install the schema and verify it

There is one Phase 2 schema migration. In the Payroll360 dashboard, open **SQL Editor → New query**, paste the entire contents of [202612090001_owner_workspace.sql](supabase/migrations/202612090001_owner_workspace.sql), including `BEGIN` and `COMMIT`, and select **Run** once. Wait for success before provisioning the owner in section 3. The migration creates six tables, constraints, indexes, audit triggers, explicit grants and owner-scoped policies. If the database already contains tables with these names, check the installation history before running the file.

For security verification, use an **empty disposable development database** with the same migration before provisioning a profile. Run `supabase/tests/owner_workspace.sql` as a single script in one connection from a privileged SQL Editor or psql. With a private test connection configured via standard PostgreSQL environment variables, the equivalent commands are:

```sh
psql -v ON_ERROR_STOP=1 -f supabase/migrations/202612090001_owner_workspace.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/owner_workspace.sql
```

The test creates synthetic identities inside a transaction, sets the anonymous/authenticated database roles and request identity, then checks both denied and permitted operations. Success ends with ROLLBACK. An exception means a failed check. Roll back an aborted transaction before retrying. Do not run fixtures on an operational database. Keep automatic grants disabled if an API operation is denied. Check the specific grants, active profile, ownership, company and policy instead.

## 3. Provision the consultant

In Authentication → Users use **Add user → Create new user**. Create the single consultant account with a unique password, confirm the email through the administrative workflow and copy its user UUID. Verify the person's identity before provisioning. Do not use the invitation workflow.

In the same project's privileged SQL Editor, replace the UUID and name below and run once:

```sql
insert into public.profiles (id, full_name, is_active)
values ('REPLACE-WITH-AUTH-USER-UUID'::uuid, 'REPLACE WITH OWNER NAME', true);
```

The active profile is unique. The client can neither insert nor activate profiles. A second Auth user created solely in a disposable development project should reach **Access denied** at login. Leave that user without a profile. Disable a compromised owner's access immediately with the following privileged update:

```sql
update public.profiles set is_active = false
where id = 'REPLACE-WITH-AUTH-USER-UUID'::uuid;
```

## 4. Connect Angular

1. From the intended project's Connect dialog or Project Settings, copy its **Project URL** and **publishable** API key beginning with `sb_publishable_`. Verify the project reference in the URL.
2. This checkout already has the supplied URL and publishable key in the Git-ignored `.env.local`. On a fresh checkout, copy `.env.example` to `.env.local` beside package.json and fill in those two values. Pre-existing shell variables take precedence, so use the same Payroll360 project reference in build environments.
3. Run `npm ci` for a fresh checkout and `npm start` for development. Visit http://localhost:4200. Use `npm run build` for production compilation.
4. The prestart/prebuild/prewatch script reads .env.local and writes only these two public values into the ignored `public/payroll-config.json`. Angular copies this same-origin runtime asset into the browser build. Restart or rebuild after configuration changes. If invoking the Angular CLI directly, run `node scripts/configure.mjs` first. Missing values show a configuration error and keep protected pages closed.
5. For a future Cloudflare static-assets build, supply the same two public build variables and run npm run build. Serve the generated JSON asset as JSON, use SPA fallback for internal routes and prevent stale caching of the config. Browser code reads the file with no-store. This phase does not deploy a Worker.

## 5. Check the development workflow

- Open /employees while signed out. Sign-in should return the owner to that destination. Reload the tab to check session restoration. Check the profile name/email and use Log out to leave the workspace.
- In **Companies**, add two synthetic active companies with distinct codes. Supply the required address fields and six-digit PIN. Leave optional registrations blank. View the first company and add a custom category and a principal employer.
- Select that company in the header, open **Employees** and create a synthetic employee using code 0001. Set applicability manually. Leave UAN and ESIC blank or use synthetic text values. Test editing, search, pagination with sufficient synthetic rows, and deactivation/reactivation.
- Switch to the other company. Its employee list and assignment choices must be independent. Create the same employee code there, then try a duplicate inside that company. Switch back, including while a list is loading, and confirm the displayed company and employees agree.
- Inspect the dashboard in All companies and each selected company. Reconcile active counts with the directories. Confirm recent records and the unavailable payslip metrics. An inactive company stays in the global directory for reactivation.
- Read the audit rows through the authorised connection. Check action, actor and record ID without sensitive values in the summary. Test an inactive profile and a non-provisioned session against the Data API in development. Re-enable the intended test owner through privileged SQL after the check.

## Administrator-managed password recovery

Verify the consultant's identity outside the application. Deactivate the matching profile first and terminate existing sessions using Supabase administrative controls where available. From a trusted administrative environment use Supabase Auth Admin `updateUserById(ownerUuid, { password: newStrongPassword })`. Generate and transfer the password through the owner's password manager or another secure channel. Use administrator credentials only in that trusted environment, never in the Angular project or shell history. Restore access only after outstanding sessions have been revoked or old access tokens have expired, then test a fresh password login. Keep the original Auth UUID so company ownership and audit history survive recovery. [Supabase Auth Admin reference](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid)
