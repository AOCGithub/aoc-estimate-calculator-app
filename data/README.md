# Reference data

Status: operational inventory
Reviewed: 2 December 2026

Precedence follows [documentation governance](../docs/DOCUMENTATION-GOVERNANCE.md).

- `simplified-calculator-rules.json` — current editable rules; version `simplified-2026-11-25-v7-paid-advertising-coming-soon`.
- `sheet-snapshot-20261018.json` — retained workbook/question snapshot used by compilation and regression checks; not current commercial authority.
- `commercial-rules-20261029.json` — supporting commercial rules still consumed by the compiler for the fixed-project audit, 30-day credit and deferred-service settings; it does not override the simplified category/pricing source.
- `commercial-rules-20261021.json` — superseded monthly model retained as historical data; the current build and test commands do not read it.
- `v8-rules-snapshot.json` — retained catalog/choice input used by Worker packaging.
- `catalog-v6.json` and `department-regression.json` — historical reconciliation fixtures.

Update `simplified-calculator-rules.json` for active category and estimator pricing changes. Update the 29 October commercial overlay only when an approved change affects one of the commercial settings it still supplies. Regenerate public assets and update tests/docs together. Do not promote a snapshot or fixture into a current rule merely because older code references it.
