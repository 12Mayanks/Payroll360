# Working on Payroll360

Payroll360 is the private workspace of an Indian PF and ESIC consultant serving roughly 10–15 companies. The first release prioritises accurate payslips. Read REQUIREMENTS.md, PROGRESS.md and the relevant design, database or payroll document before starting a feature. Use ROADMAP.md to identify dependencies and acceptance criteria.

## Project structure and conventions

- Work in the Angular project directory with package.json. The Git root may include neighbouring projects. Scope diffs and staging to Payroll360.
- Retain the existing CSR Angular standalone architecture, strict TypeScript and strict templates. Use Angular Router, signals for local state, typed Reactive Forms for data entry and SCSS tokens for presentation. Use Lucide icons and local/system fonts.
- Put application-wide configuration and auth/session services in src/app/core, page workflows in src/app/features, layout in src/app/layouts and used presentation primitives in src/app/shared. Create directories with their first implementation. Route metadata drives both navigation and page context. Keep the dashboard and secondary pages lazy.
- Use kebab-case file and route names, PascalCase types and components, camelCase members and snake_case SQL identifiers. Retain the scaffold's short standalone component filenames. Use semantic HTML, labelled controls, visible keyboard focus and reduced-motion support.
- Use the existing npm lockfile. Add dependencies when their feature lands. Supabase Auth and PostgreSQL/RLS back the owner workspace. Cloudflare Workers, payroll functions, jsPDF with AutoTable, SheetJS CE and JSZip are later integration points. Use GitHub for version control.
- Phase 2 implements private authentication and company/employee masters. Read SUPABASE-SETUP.md before touching infrastructure. Expose unavailable controls honestly. Implement the next phase only when requested. Keep registration, subscriptions, payments, AI and employee portals outside the product.

## Privacy and company boundaries

Use anonymised fixtures. Never commit employee spreadsheets, real IDs, bank data, payslips, credentials, tokens or private exports. Review staged contents even when ignore patterns exist. Keep payroll values and personal identifiers out of browser storage, telemetry, console output and URLs. Service-role credentials belong exclusively in trusted server environments. Disable public and anonymous sign-up. Manually provision a single consultant and a matching active profiles row.

Require an active owner profile matching auth.uid() and direct companies.owner_id ownership on every company-owned database and future storage operation. Immutable ownership keys, least-privilege column grants and composite assignment FKs are mandatory. Include company_id in queries, joins and foreign keys. Test policies using two synthetic companies, the owner, an unauthorised identity and the anonymous database role. Guards provide navigation UX. PostgreSQL RLS and least-privilege RPC permissions provide enforcement. On company or session change, invalidate scoped forms, selections, downloads, lists and caches synchronously, cancel requests and discard late results from previous contexts.

## Money and history

Read PAYROLL-RULES.md before changing any amount. Send decimal strings, validate inputs in PostgreSQL and use NUMERIC arithmetic. Finalise in one authorised transaction with a uniqueness constraint, frozen snapshots and an audit event. Version rules and rounding. Record an explanation for every override. Never derive statutory defaults from an old spreadsheet, use eval, or silently replace finalised rows.

## Verification and handover

Run npm run build and npm test -- --watch=false. Exercise deep links, sidebar, keyboard access, error/empty states and desktop/mobile widths for layout changes. For integrated features add isolation, stale-response, precision, duplicate finalisation and historical-read checks as applicable. Use synthetic fixtures for exports. Record tested behaviour, unresolved dependencies and the next step in PROGRESS.md. Update requirements, schema, design, rules and roadmap when a decision changes. Identify proposals and approvals explicitly.
