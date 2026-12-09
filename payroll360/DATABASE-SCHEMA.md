# Payroll360 database schema

## Phase 2 migration contract

The migration in supabase/migrations is the source of truth for columns and grants. Hosted installation requires manual setup. Only one active profiles row may exist. An authenticated session must match that profile, and each company must match the same owner's UUID. Disabling the profile revokes database visibility immediately.

| Table | Keys, contents and relationships | Access and integrity |
| --- | --- | --- |
| profiles | id UUID PK references auth.users, full_name text, is_active boolean, created_at and updated_at timestamptz | Partial unique index on is_active where true. Authenticated callers can read their own active profile. Privileged provisioning only. |
| companies | id UUID PK, owner_id UUID FK profiles default auth.uid(), company_name, legal_name, company_code, company_type, contact_person, email, phone, address, city, district, state, pin_code, pf_establishment_code, esic_employer_code, gstin and pan as text, is_active and timestamps | Unique normalised code per owner. Required name, type, address fields and six-digit PIN. Optional registration fields may be null. Only the owner can list or change a company. Client column grants exclude owner_id and generated metadata. |
| principal_employers | UUID id and company_id, employer_name, nullable employer_code, address, nullable contact_person and phone, activity and timestamps | Company FK, unique company/id pair and normalised company/code where supplied. Owned-company reads and scoped writes. |
| employee_categories | UUID id and company_id, category_name, category_code, nullable description, activity and timestamps | Same ownership boundary. Unique normalised code per company. A custom category has no statutory rate until a later phase. |
| employees | UUID id and company_id, employee_code, full_name, optional department, designation, category and principal UUIDs, joining/leaving dates, employment_type, optional uan and esic_number text, manual PF/ESIC booleans, activity and timestamps | Unique normalised employee code within company. Composite FKs bind each optional assignment to the same company. Date order enforced. Indexes cover company/name, joins and recent records. |
| audit_logs | UUID id, company_id, actor_id FK profiles, action, record_type, record_id UUID, change_summary text, created_at | Trigger-generated in the business transaction. Captures operation and record type, without identifier values or copied rows. Owner-readable and client-immutable. Index company/time. |

The authenticated PostgreSQL role receives SELECT on these six tables. Column-level INSERT and UPDATE apply only to editable master fields. Company_id can be supplied at child creation only. Anonymous callers receive no application table privileges. No client DELETE, profile writes, audit writes or trigger-function execution is granted. Row policies follow a non-recursive chain from child to company to profile. Archived records remain available to the owner. New child writes and child edits require an active company. The audit trigger validates caller, active profile and company ownership with a fixed search path. Ordinary updates maintain database timestamps.

## Later phases · proposed

Carry company_id through every salary, wage, payroll and payslip relationship. Use composite foreign keys for same-company references. Add effective-dated minimum_wages by state, zone, industry, category and unit, salary_components by company/code, employee-specific salary_structures and their configured lines, and versioned approved calculation rules. Exclude overlapping effective periods for a business key. Archive used definitions.

Propose unique payroll_periods by company/month, monthly_salary_entries by company/period/employee, and versioned payslip_templates by company/key/version. Store exact NUMERIC inputs, provenance, attendance, explicit rounding policy and explained overrides. Insert immutable payslips, payslip_components and an audit event atomically with a unique company/period/employee constraint. Freeze printed identity, branding, template and rule versions. See PAYROLL-RULES.md for approval gates. No payroll tables are created in Phase 2.
