# Seven-day delivery target

Work proceeds when the dependencies and acceptance checks below are met. Unverified payroll rules stay pending even if the target date passes.

| Day | Deliverable | Dependencies | Acceptance |
| --- | --- | --- | --- |
| 1 | Foundation, documentation, routes, shell, dashboard and authentication preparation | Existing Angular scaffold and confirmed scope | Strict production build and foundation tests pass. Navigation, responsive layouts and truthful empty states verified. Proposed security and schema documented. |
| 2 | Private authentication, company management/switcher and employee management | Dedicated Supabase project, manually provisioned sole owner and explicit Data API grants | Public registration disabled. Anonymous and unauthorised access denied by grants and RLS. Direct ownership and same-company assignments enforced. Switching clears stale state, including late A → B → A responses. Employee codes unique within company. |
| 3 | Minimum wage master and dynamic salary configuration | Company isolation, category definitions, approved effective-date conventions | Multiple categories, wage bases and employee structures supported. Invalid/overlapping revisions rejected. Prior versions remain available. |
| 4 | Monthly salary entry, approved calculations and Excel import | Anonymised workbook, mappings, attendance and rounding decisions, verified calculation examples | Preview identifies invalid/duplicate rows. Reviewed manual amounts reconcile. Approved functions pass exact-decimal examples. Unapproved automation remains blocked. |
| 5 | Payslip templates, PDF and print | Confirmed sample layouts, reviewed monthly entries, immutable finalisation contract | Company labels, field order, branding and optional principal employer/signature/footer render correctly. Individual PDF and combined print reconcile with snapshots. |
| 6 | Bulk generation, ZIPs, history and dashboard integration | Finalisation, database uniqueness, authorised snapshot reads and PDF output | Concurrent/retried jobs avoid duplicates. ZIP contains only selected authorised records. History reproduces original output. Dashboard aggregates reconcile for the selected scope. |
| 7 | Calculation verification, security tests, deployment, backups and user acceptance | Consultant sign-off, isolated environment, Worker routing/secrets, backup destination and restoration procedure | Approved cases reconcile, isolation and denied access tested, restore drill succeeds, and consultant accepts a complete payslip workflow. Release only after gates pass. |

Future phases extend statutory compliance and reporting after verified sources and approvals are available.
