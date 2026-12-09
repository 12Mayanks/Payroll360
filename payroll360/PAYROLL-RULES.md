# Payroll calculation rules

**Approval status:** Statutory rates, thresholds, applicability, wage rates, attendance divisors and rounding policies are pending consultant verification. This phase implements no financial calculation. Historical Excel formulas are evidence for review only.

## Input and calculation contract

1. Capture the selected company, employee and period together. Validate active owner access and matching ownership before reading any wage or salary configuration. Keep imported decimal strings and exact source references through review. Keep employee IDs as text.
2. Resolve effective employee structure, wage classification, component settings, rule version and rounding policy for the period. Reject missing or overlapping rules. Hold a mid-period revision for review until the consultant approves splitting or another treatment.
3. Select an allow-listed calculation method. Store typed, validated parameters. Reject unknown methods, dependency cycles, invalid bases and code expressions. Run authoritative arithmetic inside PostgreSQL using NUMERIC. UI previews must be labelled and must use exact decimal semantics if introduced.
4. Allow approved manual or imported component amounts while automation is awaiting approval. Require review and source provenance. A manual override of a proposed or existing amount requires a reason, previous and replacement amounts, actor, timestamp and approval per company policy.
5. Persist finalised header, components, template/branding, effective inputs, rule versions, totals and audit event atomically. Lock the reviewed draft/version and use a database uniqueness constraint per company/employee/period. A retry returns the matching result or reports a conflict. An amendment must be explicit and linked to its original.

## Earnings and deductions

| Method | Required configuration and gates |
| --- | --- |
| Fixed | Agreed amount, basis, effective dates and proration choice. |
| Attendance proration | Explicit numerator (approved paid units), denominator and day/hour basis. Reject a zero divisor. Confirm how leave, holidays, weekly offs, joining/leaving and partial days contribute. |
| Percentage | Approved percentage and explicit base component set, version and sequence. Use decimal arithmetic. |
| Minimum wage | Match company, state, zone, employment, category, basis and effective range. Keep basic and DA/VDA separate. Validate any conversion and revision treatment before applying. |
| Overtime | Approved hours, rate basis and multiplier. Verify eligibility and limits before automation. |
| Manual/imported | Reviewed amount per selected component, source and person accepting it. Flag omissions, duplicates, unexpected components and negative values. |

Assign every component an earning or deduction direction. Store ordinary component amounts as non-negative magnitudes. Sum final earning lines for gross, sum deduction lines for total deductions, subtract deductions from gross for net payable. Hold negative net for review. Do not infer missing input as zero or count subtotals as components. Net in words must represent the same final amount and currency as the printed net.

## Precision, rounding and preservation

Propose final INR amounts as NUMERIC(18,2), configured amounts/rates at higher scale and unrounded intermediate arithmetic in NUMERIC. Validate excess precision **before** coercing to a scale-limited column. The consultant must approve precision, tie-breaking, line versus total rounding, any whole-rupee statutory treatment and residual handling. Until signed off, accept reviewed final manual amounts at the agreed precision and block automated finalisation without a selected policy. Store the unrounded result, rounded value and policy version. PDFs, history, exports and dashboards consume the stored final amounts.

Version effective dates and rule sources. Record who approved a revision and when. A later master edit or rule revision affects future eligible calculations only. Corrections need a linked amendment and an audit trail. Approval for correction workflow and retention remains pending.

## Verification before enabling a rule

- Reconcile anonymised, consultant-approved examples line by line and in aggregate. Cover zero, cents, half-way ties, cumulative fractions, maximum supported value, excess decimals, negative inputs and deductions exceeding earnings.
- Exercise full/partial attendance, leap February, unusual working weeks, zero divisor, duplicate attendance categories, joining/leaving and fractional overtime.
- Select wages at both effective-date boundaries, reject overlaps/gaps and test mid-month revisions. Test different structures for two employees within one company and identical employee codes across companies.
- Test blank/duplicate import rows, text identifiers, unapproved statutory methods, invalid dependency graphs, unauthorised overrides and changes to a draft between review and finalisation.
- Retry finalisation concurrently, deactivate the owner profile during processing, read frozen totals after master edits and reconcile individual, printed and bulk outputs.

**Verification register:** PF, ESIC, PT, MLWF, minimum wages by jurisdiction and classification, TDS treatment and other statutory components each require applicability, source, effective interval, basis, rounding, approving reviewer and approved examples. All are pending. No legal rates have been supplied.
