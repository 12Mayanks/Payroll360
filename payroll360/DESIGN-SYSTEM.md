# Payroll360 design system

A compact light workspace supports prolonged spreadsheet and payroll entry. Shared styles live in src/styles with semantic variables in _variables.scss. The dashboard is the reference for hierarchy, spacing and navigation.

| Role | Token | Usage |
| --- | --- | --- |
| Primary | #1E3A5F | Primary button, action icons |
| Primary dark | #14243D | Sidebar and wordmark background |
| Primary hover | #294B73 | Primary interaction state |
| Canvas / surface | #F5F7FA / #FFFFFF | Workspace / panels |
| Text / secondary | #172033 / #64748B | Values and labels / supporting text |
| Border | #E2E8F0 | Surface edges and row separators |
| Success / warning | #15803D / #B45309 | Confirmed / needs attention |
| Error / information | #DC2626 / #2563EB | Invalid or failed / informational |

## Type, spacing and layout

Use Inter when installed, then local system sans-serif. Page titles are 24px, section headings 18px, card headings 15–16px, body 14px, tables 13–14px and supporting text 12–13px. Uppercase 10px group labels are limited to sidebar navigation. Use tabular numerals for money and align amounts consistently. Use 4, 8, 12, 16, 20, 24 and 32px spacing, 6px control corners and 8px panels. Keep shadows for elevated overlays. Use Lucide strokes and no external font requests.

The 242px desktop rail can collapse to icons. Group related navigation and mark the active page visually and with aria-current. At widths below 1024px, use a labelled modal drawer with keyboard focus containment and Escape dismissal. Set the page title in the header breadcrumb and browser tab. Select the active company centrally and show period context for monthly work. On narrow screens wrap the context row, stack primary actions, reduce statistic columns to two and stack larger panels. Scroll wide tables within their own region.

## Components and states

| Pattern | Behaviour |
| --- | --- |
| Buttons | Use one navy primary action in the page header. Secondary actions have a border. Use a link for navigation and a button for an operation. Give icon-only controls a name and collapsed links a tooltip. |
| Inputs and selects | Use visible labels, a consistent control height and clear focus. Associate hints/errors with aria-describedby, mark invalid fields and explain the correction. Company and employee editors use typed Reactive Forms, grouped fields and inline validation. Disable context selectors while unavailable. |
| Tables | Header cells carry column scope. Add an accessible caption and a focusable horizontal scrolling region. Preserve identifiers as text and align monetary columns to the end. |
| Cards | Use subtle one-pixel borders and restrained corners. Stat cards contain a metric, a scope and its value. An em dash denotes an unavailable figure. Zero requires a completed query. |
| Dialogs | Use a labelled native dialog, initial focus, a visible close affordance, Escape and focus restoration. Keep validation errors inside the dialog. |
| Status and alerts | Pair semantic colour with a written state. Reserve inline errors for actionable feedback. Use role=alert for urgent failures and a polite live region for routine confirmations. |
| Loading | Preserve panel dimensions, set aria-busy and expose a short status message. Keep previous-company data out of loading surfaces. |
| Empty | Give the scope and next valid step. Distinguish unavailable data, an empty result set and a filtered result with no matches. |
| Errors | Preserve valid same-company form inputs, identify the failed operation and offer a retry when safe. Redact payroll details from diagnostics. |

## Master directories and sign-in

Keep the existing header and rail. The header company picker filters active companies and highlights the selected scope. Directory tables use server-filtered results, scoped search and compact row actions. Related employers and categories stay inside company details. Use a labelled modal editor with grouped fields, a visible Cancel action, confirmation for discarding edits and an explicit save-in-progress state. Password entry uses a labelled visibility toggle and a generic recoverable error.

## Accessibility checks

Test keyboard navigation, visible focus, skip link, meaningful document titles, labelled regions and return focus after overlays. Keep text at WCAG AA contrast, include text equivalents for colour and icons, and respect reduced motion. Validate at 360, 390, 768, 1024, 1440 and 1920px, plus keyboard use and enlarged text before introducing data-entry screens.
