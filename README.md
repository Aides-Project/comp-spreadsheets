# Spreadsheets

## Overview

Use Spreadsheets to check a budget, clean up rows or chart monthly expenses in
an Excel workbook. The signed 1.0.0 package works with local `.xlsx` files.
Review the changes in Aides before saving a copy.

The development package adds separate sources for Numbers on a Mac and Google Sheets. The Google features require reviewed clients and are unavailable until those approvals are in place. Local Excel work stays offline.

## Features

- Read a range in the English or Simplified Chinese grid. Check cell types,
  formats and formulas, then filter rows by exact values.
- Create sheets, append rows, trim text, sort full rows and stage typed edits.
  The preview shows workbook structure and values.
- Group spending by month and category and create a column chart.
- Show one numeric Excel cell and its calculation status in a read-only Widget.
- Review changes to a selected Google spreadsheet. Compare original, calculated
  and displayed values, append a text row, write typed values or apply a format
  across a range. Formulas require a separate action. Create a blank cloud
  workbook, open the verified original or save a new Excel copy.

## Getting started

1. Install Spreadsheets from the signed Aides catalog and add it to an Area.
2. Bind the **Spreadsheets** grid to **Selected workbooks**. Choose an
   `.xlsx` file on the host and grant read access.
3. Check the first sheet or select **List sheets and check protection**.
   Enter the exact sheet name and an uppercase range such as `A1:D10`.
   Select **Read this page**. Use `A11:D20` for the next page and keep
   each page within 500 populated cells.
4. For Chat, bind **Analyze spreadsheets** to the same connector and use a
   local model. To track one value instead, bind **Workbook metric** to
   **Selected numeric cell** separately and choose the workbook, sheet and cell.

### Select a Google spreadsheet

In Area settings, choose **Google Sheets · manual** and sign in with the
intended account. Use Google Picker to grant access to one spreadsheet.
Open **Google Sheets** and select a grid by name and tab ID. Refresh to check
the latest names. Use **Google Sheets files** for the original link and copies.
To start without a file, enable only creation and enter a new title. Choose
the created file separately, then enable the desired operations. Neither
creation nor account switching changes an existing selection automatically.

### Chat previews

After an approved inspection, Chat can show a read-only table on the
requesting device. Excel shows the selected sheet, range, returned cell
addresses, types, calculation states and values. Numbers distinguishes a
sheet and table list from a range inspection. Check the sheet and table
before comparing raw and displayed values.

A sample or filtered page may omit rows. Never use it as a total for a
whole sheet. Formulas stay in the review view. Expanding a card does not
run formulas, reopen Numbers or request more cells. To save changes, use
the separately authorized review flow. A matching view binding is required
to open the source. Expired or revoked results require a fresh inspection
with permission.

## Examples

### Compare Google Sheets values and edit a range

Select May and read B2:B5. If B2 displays a rounded or localized amount,
check its literal and effective values. Dates may be serial numbers. Select
**Literal text** to preserve identifiers such as 0007 or text beginning with
an equals sign. To edit numbers, enter one plain decimal per line in row
order, with a period and at most 15 digits per number. Select **Compare
proposed changes**, check each address, then approve the change. Use a new
preview after any change, submission or five-minute expiry.

- To append to A4:C5, check that row 4 has data and row 5 is blank. Enter
  three lines for A5 through C5 in **Append text row** mode. No rows shift.
- For a single column of numeric literals B2:B4 and a total in B5, select
  B2:B5 and enter =SUM(B2:B4) in **Formula** mode. Compare and use the
  separate formula confirmation. Other supported functions are MIN, MAX,
  COUNT and AVERAGE. A checked formula is distinct from its calculated result.
- To format the selected rectangle, enter bold, regular, decimal, date or
  percent in **Format range** mode. Number formats do not convert text.
- In eligible local Chat, ask “Compare the raw and displayed values in
  May!B2:B5 in my selected Google spreadsheet.” If a new approval or the
  official tool is unavailable, continue independently in the native view.

### Find food expenses

Ask “Read May!A1:D20 and show the expense rows where B equals Food.”
Check that identifiers such as `0007` stay text. Pending formulas have no
current value. Review the row numbers before trimming or sorting. **A filter
only affects reads.** An edit uses the entire range.

### Create and review an Excel budget

Ask “Create a workbook with a Food expense of 1.25 on April 11 and 2.25 on
May 11, 2026. Use separate sheets, group totals by month and category and
chart the two groups.” The [sample draft](test/fixtures/expenses.json) uses
two non-overlapping ranges without headers. In the grid, preview the groups
before entering the chart range. Recompute totals after changing source rows.

Check sheet names and cell types before editing a template. Each grid edit
starts from the selected original. Review the changed ranges and pending
formulas, then select **Review Save As…**. Approve the copy and reopen the result before the next edit.
Chat can stage several changes together. To track the new value in the Widget,
select the saved copy.

### Work with Numbers on a Mac (in development for 1.1.0)

Bind the **Numbers** view and optionally the **Work with Numbers** Skill
to **Numbers on a Mac**. Choose the Mac and allowed operations. For existing
work, select a trusted, locally downloaded single-file `.numbers` spreadsheet
and save pending changes in Numbers first. For new files or copies, select
an output folder.

1. Open **New spreadsheet** for a blank file or browse templates in batches
   of 20. If names repeat, use the returned entry to identify the template.
   Selecting it creates nothing. Choose an unused `.numbers` name and approve
   creation.
2. For an existing spreadsheet, check the Mac, document, sheets and tables.
   Open a working copy or save a new copy. Each edit saves a **new copy**.
   Select and inspect that copy before making another change.
3. Turn on **Inspect or edit tables** and enter the exact sheet and table.
   Add, rename or select a sheet, add or rename a table, or insert or remove
   one whole row or column. Count from one. Preserve headers, footers and
   the last data row and column. Check the sheets and tables again after
   filling in the fields.
4. Enter a range such as `B2:B4`, choose the intended change and select
   **Review this range**. Check the type, value, formula and formatted display
   separately. Editing the draft clears the review.

Try sheets named April and May, both with an Expenses table, plus a Revenue
table in May. Read `B2` in all three tables and compare the sheet and table
names. In May, Expenses, review `B2:B4`. With `123.456789012345` in B2 and
`2.25` in B3, request `=SUM(B2:B3)` in B4. Reopen the saved copy to compare
the formula, result and rounded currency display. The [sample cases](test/fixtures/contracts-numbers.json)
also cover dates and sort order.

## Requirements

- Spreadsheets 1.0.0 requires Aides 0.8.0 or later. Offline Excel processing
  uses the host file and XLSX handlers. It needs no Office installation,
  network connection, service account or embedded executable. Use a local
  model for the Skills.
- The 1.1.0 development package requires Aides 0.8.1 or later. Only the
  Numbers connector needs Numbers installed on a Mac with an active, unlocked
  desktop and Automation permission for Aides. If that Mac is offline or locked,
  restore the session and resolve any dialogs there.
- The 1.2.0 preview requires Aides 0.8.3 or later with chat summary
  support. Both connections keep their existing grants. The metric Widget
  remains separate.

- Version 1.3.0 needs Aides 0.8.3 or later with ecosystemServices 2.
  Older hosts must keep the compatible package. Google access requires an
  online account, administrator permission where applicable, approved Google
  projects and quota. Organization plans and provider fees may apply. Check
  [Google usage tiers](https://developers.google.com/workspace/guides/quota-usage-tiers).
  Read at most 100 cells per request, up to 128 sheets in the catalog.
  Use smaller ranges for long text. Protected and merged ranges are read-only.

### Excel limits

A batch can contain up to 128 edits. Keep long IDs as text and numbers within
the host's precision. Local calculation supports SUM and basic arithmetic on
numeric cells in the same sheet. Unsupported formulas lose their cached values
and need recalculation. Protected or complex sheets may be read-only.

### Numbers limits (in development)

Review at most 128 cells in one unfiltered table. Enter one value per line in
row order without blank lines. Use text for IDs. Text with formula-like prefixes
is rejected. Use plain decimal strings up to 15 significant digits, UTC dates
like `2026-05-02T03:04:05Z` and booleans `true` or `false`.

Enter formulas separately with a target cell and a leading equals sign.
Reference only literal cells in the reviewed rectangle. The Mac must be able
to verify the calculation. Supported operations include arithmetic, SUM, MIN,
MAX, COUNT, AVERAGE, ABS, ROUND, IF and PRODUCT. Avoid self-references and
external links. Sort all data rows and columns together, excluding headers
and footers. Ambiguous comparisons can prevent verification.

CSV exports only the reviewed range, escapes risky formula prefixes and uses
displayed values that may lose precision. Excel and PDF exports include the
**whole workbook**. Use the matching `.xlsx` or `.pdf` extension. The host
verifies a new local file and checks representative content. Reopen it to
check formulas, dates, precision, charts, fonts and page breaks. Cloud
synchronization is separate.

## Permissions

- Grant read access to a single workbook when possible. Directory listing
  needs a separate grant. Allow creation in a separate output folder to save
  copies. Replacing an Excel original requires a separate update grant and
  explicit approval. Declining a write leaves the source unchanged.
- Grant the Widget access to one numeric cell separately. It receives only
  the value and calculation status. Leave it unbound if access is unavailable
  or revoked. Spreadsheets installs no scheduled tasks.
- The proposed Numbers upgrade does not convert workbooks or inherit Excel
  access. Approve each operation on the selected Mac, including inspections.
  Check the destination and export scope before approving a write.

- Google sign-in requests identity and per-file access (openid and drive.file).
  Manual actions use Sheets REST and selected-file metadata. Only grant storage
  and a separate output folder when exporting. This saves the **entire**
  spreadsheet, including hidden tabs, as a new XLSX file, up to 10 MB.
  Check charts, formulas and precision. Aides does not overwrite the original
  when exporting. Explicit edits change the shared original and can notify
  collaborators. The host rechecks the target before writing and verifies
  the result, but there is no atomic revision lock. Refresh after a conflict.
- The Google Sheets Skill needs its own reviewed agent project, Picker selection, local
  model approval and pinned [Sheets MCP tools](https://developers.google.com/workspace/sheets/api/reference/mcp).
  It cannot borrow manual permissions, export, create or use cloud inference.
  No automatic sync, indexing or Google Widget access. Disconnect each source
  in workspace accounts and remove access in Google account settings. Remote
  originals and previously saved copies remain. Remove unwanted copies manually.

Reselect changed files and inspect them again after a conflict. Choose a
fresh name if a file already exists. If a write is uncertain, check its
receipt in Activity and the destination before trying again. Never retry
automatically. Revoking access or uninstalling leaves originals and saved
copies in place. There is no component database to migrate.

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

Use Node.js 24.12 or later. The [workflow pins](.github/workflows/check.yml)
stay unchanged until the ecosystem tools are approved. For local 1.3.0
checks, point AIDES_COMPONENT_CLI at the reviewed development checkout with
ecosystemServices 2 support. Run publication check from the repository root.
Preview views/sheets.json with test/fixtures/sheets-preview.json and
views/sheetsfiles.json without a fixture. Check normal, empty, denied and
error states in both languages, then verify the ZIP upgrade and rollback
in an isolated host. Preserve disabled operations, bindings and local files.

Use [synthetic range receipts](test/fixtures/contracts-chat.json) to check
calculated, pending and empty cells. In an isolated chat, approve a filtered
Excel read and a Numbers inspection separately. Check both languages, a
narrow window, keyboard navigation and light and dark appearances. After
revocation or expiry, reopen the chat and verify that no values appear
and no inspection runs.

Check the archive, binding, refusal paths and removal in a disposable workspace. Keep workflow pins aligned. Production requires the official signed catalog and release approval. A debug ZIP does not imply publication.

GitHub Releases for official components describe catalog versions. The
signed catalog is the only official installation source.

The v1 schema bounds mixed batches to 128 objects. Its strict object decoder
cannot declare a value union, so the host XLSX handler checks every edit key
and value type before staging. The native text and number actions also
constrain values in their schemas.

For integration tests set AIDES_OFFICE to the absolute path of the isolated AidesOffice helper and run python3 test/workbook.py. Tests use the standard library, local synthetic bytes and an independent ZIP/XML reader.

Presentation 4 uses English by default. Add translations in component/locales. Check both views and the Widget with the synthetic fixture and a disposable debug AidesDesktop. Repeat for empty, error and denied states and both en and zh-Hans.

~~~sh
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/grid.json" --state normal --component-language en --fixture "$PWD/test/fixtures/preview.json"
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/numbers.json" --state normal --component-language zh-Hans
"$AIDES_DESKTOP" --component-preview "$PWD/component/widgets/metric.json" --state normal --component-language zh-Hans --fixture "$PWD/test/fixtures/preview.json"
~~~

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md).
Include a synthetic regression case and document permission and compatibility
changes in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
