# Payroll360 requirements

## Audience and delivery

One authorised consultant manages approximately 10–15 client companies. The seven-day target is an internal payslip workflow from reviewed salary inputs to traceable, downloadable payslips. Financial accuracy, privacy and isolation govern release readiness. Phase 2 connects the existing shell to Supabase and delivers the owner’s company and employee directories.

## Confirmed business requirements

| Area | Required behaviour for Version 1.0 |
| --- | --- |
| Access and company management | Manually create one consultant account and one explicitly active profile. List its directly owned companies, select one centrally, manage company address, branding and contractor/principal employer relationships. Only aggregate permitted companies on the dashboard. |
| Employees | Maintain independent company directories with company-unique employee code, name, department, designation, category, joining date, UAN and ESIC insurance number where applicable. Preserve identifiers as text. |
| Wage master | Maintain company-specific state, zone, industry/employment, category, basic wage, DA/VDA, monthly/daily/hourly basis and effective dates. Include custom categories and retain revisions. |
| Salary structures | Assign structures to individual employees. Support configurable components and methods per company, including manual amounts. Preserve effective versions and reject ambiguous rules. |
| Attendance and entry | Select company and salary month/year, record calendar, present and paid days, paid leave, weekly offs, public holidays and overtime hours. Enter or review earnings and deductions before finalisation. |
| Excel | Enable company-scoped import/export, preview and validation before writing salary entries. Treat workbook values as inputs requiring review. Preserve decimal precision and text identifiers. |
| Payslip layout | Show company name, logo and address, optional principal employer name/address, month/year, applicable employee and attendance fields above, itemised earnings/deductions, gross, deductions, net payable and net in words. Configure visibility, labels, order, signature and footer by company. |
| Distribution | Generate individual and bulk payslips, download individual PDFs, print combined PDFs and download bulk ZIPs. Authorise every history read and download. |
| History | Freeze company, employee, template, branding, component inputs/results, calculation versions and overrides at finalisation. Existing payslips must reproduce after master edits. |

Earning examples include basic wages, DA/VDA, HRA, conveyance, medical, performance, EXL, other allowance, overtime, incentives, bonus and custom items. Deduction examples include PF, ESIC, professional tax, Maharashtra Labour Welfare Fund, advance, TDS, loans and custom items. Each company selects applicable components. Fixed, prorated, percentage, minimum-wage, overtime and manual methods require explicitly configured parameters.

## Confirmed non-functional requirements

Isolate all company data at the database boundary. Clear local state and disregard stale requests when company changes. Require exact decimals, approved rules, explicit rounding and auditable overrides. Reject invalid amounts and duplicate finalised records. Keep sensitive exports and logs private. Design for compact desktop entry, keyboard navigation and mobile access. Favour zero initial infrastructure cost where practical. Keep Angular client-rendered. Future compliance work includes PF and ESIC modules and other verified statutory workflows. Public registration, commercial SaaS and employee self-service are outside scope.

## Proposed implementation decisions

Use Supabase Auth, direct owner-based PostgreSQL RLS and, in a later phase, versioned finalisation functions. Provision private company-scoped storage for brand assets and generated files. Distinguish global authorised summaries from scoped editing. Key state by user, company and payroll period, increment a context generation on switch (including A → B → A), and compare it before applying asynchronous results. Close editors and clear selections synchronously. Use typed Reactive Forms and explicit import confirmation. Introduce jsPDF/AutoTable, SheetJS CE and JSZip in their scheduled phases. Serve the CSR application through Cloudflare Workers with SPA fallback after security review.

## Release acceptance

1. The single authorised consultant can switch between two owned companies without retaining a prior employee, draft, import selection or delayed result. An authenticated user without the matching active owner profile cannot read, mutate, export or aggregate its rows by direct API calls.
2. The consultant can configure different wage periods and salary structures for two employees, enter or import a month, identify invalid rows and review exact amounts before submission.
3. Simultaneous finalisation attempts yield one accepted payslip per employee/period. Financial totals reconcile under the approved policy and every override has a reason, actor and timestamp.
4. A historical PDF retains the original names, branding, line items, net in words and totals after master edits. Single, combined print and ZIP outputs match the frozen records.
5. Only the active owner can enter the workspace after restoration or password sign-in. Directories support create, edit, deactivate and reactivate. The dashboard scopes active counts and recent records to the current selection. Payslip metrics remain unavailable.

## Awaiting verification

The consultant must confirm workbook layouts, import conflict handling, employee code conventions, applicability by establishment and jurisdiction, authoritative circulars, attendance divisors, rounding and override authority. Obtain anonymised templates, preferred labels/languages and branding, confirm correction/reissue, retention and backup requirements, and agree what qualifies a company as pending. Record approvals and their effective dates in PAYROLL-RULES.md before enabling automated calculations.
