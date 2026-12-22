# Spreadsheets

Read a selected .xlsx workbook offline with Aides 0.9.0 or later and the host v1 file and XLSX handlers. Enable Spreadsheets in one Area. Select the workbook on the host, grant read access and bind the Analyze spreadsheets Skill to that connector. Use a local model. Try “Read May!A1:D20 and show the expense rows where B equals Food.” Cell text such as 0007 stays text. Pending formulas have no current value.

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
