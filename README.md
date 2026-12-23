# Spreadsheets

Spreadsheets 1.1 requires Aides 0.8.1 or later. Choose the offline Excel grid or bind the Numbers view to a selected Mac. Each has separate permissions. Upgrading does not convert workbooks, grant Numbers access or attach an existing Excel file to Numbers. Older Aides clients can keep using the compatible 1.0 package.

## Excel offline

Read a selected .xlsx workbook offline with the host v1 file and XLSX handlers. Enable Spreadsheets in one Area. Select the workbook on the host, grant read access and bind the Analyze spreadsheets Skill to that connector. Use a local model. Try “Read May!A1:D20 and show the expense rows where B equals Food.” Cell text such as 0007 stays text. Pending formulas have no current value.

No network, credentials, Office installation or embedded executable is required. Prefer one file over directory access. Directory listing needs a separate grant. Revoking a grant or removing the package leaves external workbooks intact. There is no component database or migration. Re-select the file if its version changes.

## Numbers on a selected Mac

Enable Numbers on a Mac in this Area and choose the target Mac and the operations to allow. Attach the Numbers view and, if wanted, the Work with Numbers Skill to that connector. Numbers must be available on the target with a signed-in, unlocked desktop and Automation permission for Aides. Choose a trusted .numbers file for existing work, an output folder for new files, or both. Use a downloaded, single-file spreadsheet. Save any pending changes in Numbers first.

1. Open **New spreadsheet** to create a blank file or browse templates in batches of 20. Choose by the returned entry if names repeat. A template selection does not create a file. Choose a fresh name ending in .numbers and approve creation.
2. For an existing spreadsheet, check the sheets and tables. Confirm the selected Mac and document. Open a working copy or save a new copy with an unused name. Edits also save a **new copy**. Select that file and inspect it again to continue a series of edits.
3. Turn on **Inspect or edit tables**. Enter exact sheet and table names. Add, rename or select a sheet, add or rename a table, or insert or remove one whole row or column. Use one-based indices and preserve headers, footers and the last data row and column. Prepare fields first, then check the sheets and tables again before submitting.
4. To inspect cells, enter an uppercase rectangle such as B2:B4. Choose a change if needed and select **Review this range**. Check the displayed type, underlying value, formula and formatted display separately. Any draft change clears the review. Approve only the intended operation on the selected target.

A range can contain up to 128 cells in one unfiltered table. Enter values in row order, one value per line, without blank lines. Keep identifiers like 0007 as text. Formula-like text prefixes are rejected. Numbers accepts plain decimal strings up to 15 significant digits, UTC dates like 2026-05-02T03:04:05Z and boolean values true or false. Write formulas separately with an explicit target and a leading equals sign. Only refer to literal cells in the reviewed rectangle. Arithmetic and SUM, MIN, MAX, COUNT, AVERAGE, ABS, ROUND, IF and PRODUCT are supported when the target can verify them. Avoid self-references and external links. Check the formatting controls on the saved copy. Sorting requires every data row and column without header or footer rows. Ambiguous comparisons can prevent verification.

### Budget example and export checks

Use a test workbook containing April and May sheets, both with an Expenses table, and a second May table named Revenue. Read B2 in each and check the sheet and table names. Select May, Expenses and B2:B4. With 123.456789012345 in B2 and 2.25 in B3, request =SUM(B2:B3) in B4. Check the formula, computed value and rounded currency display against the saved copy. These [synthetic cases](test/fixtures/contracts-numbers.json) include dates, order checks and separate same-address reads.

CSV contains only the reviewed range. It uses displayed values, so precision can be lost. Risky formula prefixes are escaped. Excel and PDF include the **whole workbook**. Choose the matching .xlsx or .pdf extension. A verified export confirms a new local file and host checks of representative content. Reopen it to check formulas, dates, precision, charts, fonts and page breaks. Cloud synchronization is separate.

If Numbers is missing, locked or offline, restore the selected session and check access. Resolve dialogs on that Mac yourself. Reinspect or reselect the source on a conflict. Choose a different name after a collision. If delivery is uncertain, check Activity and the destination before making another request. Never retry automatically. Revoking a grant or uninstalling leaves original files and published copies intact. The Excel grid and numeric Widget do not need Numbers.

## Development

Use Node.js 24.12 or newer, an isolated debug host, and synthetic data. Read [AGENTS.md](AGENTS.md) before editing. For local development set AIDES_COMPONENT_CLI to an absolute path to the same commit as the workflows.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
for step in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$step" component || exit 1
done
for fixture in test/fixtures/contracts*.json
do
  node "$AIDES_COMPONENT_CLI" test component "$fixture" || exit 1
done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Check the archive, binding, refusal paths and removal in a disposable workspace. Keep workflow pins aligned. Production requires the official signed catalog and release approval. A debug ZIP does not imply publication.

## Create and review a workbook

Grant create on a separate output folder. Ask for a new workbook with April and May expenses grouped by month and category, with a chart. The [synthetic draft](test/fixtures/expenses.json) shows an exact request. For a template, review the sheet and types before staging. Check the changed ranges and pending formulas before approving Save As. Approve replacement only when intended and when the original has a separate update grant. A refused write keeps the source. If a write is uncertain, check its receipt before retrying. Reopen the result to verify it.

The v1 schema bounds mixed batches to 128 objects. Its strict object decoder cannot declare a value union, so the host XLSX handler checks every edit key and value type before staging. The separate native text and number actions also constrain cell values in their schemas. Numeric inputs must be within the host's precision. Store long IDs as text. Only SUM and basic arithmetic over numeric cells on the same sheet are calculated locally. Recompute summaries after changing source rows. Unsupported formula caches are invalidated. Protected or complex sheets can be read-only. This component provides structural previews only.

For integration tests set AIDES_OFFICE to the absolute path of the isolated AidesOffice helper and run python3 test/workbook.py. Tests use the standard library, local synthetic bytes and an independent ZIP/XML reader.

## Native grid and metric

Bind the grid to Selected workbooks. Choose an XLSX, inspect the first sheet and list sheet names. Enter an exact name and an uppercase range. Read A1:D10, then A11:D20 to page. Keep each page below 500 populated cells. The page shows types, formats and formulas. Review row numbers before trimming or sorting. A filter only affects reads. For grouped totals select two non-overlapping data ranges without headers. Preview the groups before entering the chart range. For each edit the host stages a fresh copy from the original. Save and reopen before starting another edit. Chat can stage several edits together.

Bind the optional metric Widget separately to Selected numeric cell. Grant a single workbook, sheet and numeric cell through the host. A compatible host returns a value and calculation status only. When unavailable or revoked, leave it unbound. Reselect the saved copy to see its new value. No scheduled tasks are installed.

Presentation 4 uses English by default. Add translations in component/locales. Check both views and the Widget with the synthetic fixture and a disposable debug AidesDesktop. Repeat for empty, error and denied states and both en and zh-Hans.

~~~sh
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/grid.json" --state normal --component-language en --fixture "$PWD/test/fixtures/preview.json"
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/numbers.json" --state normal --component-language zh-Hans
"$AIDES_DESKTOP" --component-preview "$PWD/component/widgets/metric.json" --state normal --component-language zh-Hans --fixture "$PWD/test/fixtures/preview.json"
~~~
