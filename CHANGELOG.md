# Changelog

## Unreleased

### Added

Planned for 1.1.0.

- Add an optional Numbers connector, Skill and English and Simplified Chinese view. The offline Excel grid and Widget retain their separate bindings.
- Browse templates, inspect tables and exact ranges, save new copies and verify typed changes, formulas, row order and formatting. Export reviewed cells as CSV or an entire workbook as Excel or PDF.
- Require an explicit target and approval. Changed drafts invalidate the review. Uncertain writes need reconciliation before retrying.

## 1.3.0

### Added

- Compare typed values, displayed results and formulas in one selected Google spreadsheet. Review literal edits, an appended text row, formatting and separately confirmed formulas. Open a checked original, create a blank workbook or save a separate whole-workbook Excel copy.
- Isolate manual Google access from an optional local Chat connection. Both require reviewed provider configuration.

### Upgrade

- Requires Aides 0.8.3 with ecosystemServices 2. Keep existing Excel, Numbers and Widget bindings. Connect Google separately. Use a fresh preview after conflicts and check the original after an uncertain result.

## 1.2.0

### Added

- Preview approved Excel and Numbers inspections in read-only chat tables. Check the exact sheet and range, calculation status in Excel, and raw and displayed values in Numbers.
- Distinguish samples from complete sheets in English and Simplified Chinese. Saving changes still requires separate review.

## 1.0.0

### Added

- Inspect selected XLSX ranges offline and filter rows by exact values.
- Stage typed edits, new sheets, full-row sorts, cleanup, grouped totals and column charts. Save only after separate host review.
- Add English and Simplified Chinese grid, range review, explicit export and a separate read-only metric Widget.
- Pass mixed number, date and text batches through strict host input validation. The XLSX handler checks per-operation fields.
