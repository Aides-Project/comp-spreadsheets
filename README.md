# Spreadsheets

Read a selected .xlsx workbook offline with Aides 0.8.0 or later and the host v1 file and XLSX handlers. Enable Spreadsheets in one Area. Select the workbook on the host, grant read access and bind the Analyze spreadsheets Skill to that connector. Use a local model. Try “Read May!A1:D20 and show the expense rows where B equals Food.” Cell text such as 0007 stays text. Pending formulas have no current value.

No network, credentials, Office installation or embedded executable is required. Prefer one file over directory access. Directory listing needs a separate grant. Revoking a grant or removing the package leaves external workbooks intact. There is no component database or migration. Re-select the file if its version changes.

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
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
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

Presentation 4 uses English by default. Add translations in component/locales. Check both pages with the synthetic fixture and a disposable debug AidesDesktop. Repeat for empty, error and denied states and both en and zh-Hans.

~~~sh
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/grid.json" --state normal --component-language en --fixture "$PWD/test/fixtures/preview.json"
"$AIDES_DESKTOP" --component-preview "$PWD/component/widgets/metric.json" --state normal --component-language zh-Hans --fixture "$PWD/test/fixtures/preview.json"
~~~
