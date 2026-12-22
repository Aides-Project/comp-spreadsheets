"""Offline XLSX integration. Never opens user workbooks."""
import io
import json
import os
from pathlib import Path
import struct
import subprocess
import unittest
import xml.etree.ElementTree as ET
import zipfile

office = Path(os.environ["AIDES_OFFICE"]).resolve(strict=True)
expenses = json.loads((Path(__file__).parent / "fixtures/expenses.json").read_text())["params"]
main = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def invoke(params, source=None, *, read=False, reject=False):
    header = json.dumps(dict(profile="xlsx", action="inspect" if read else "transform",
                             params=params, hasSource=source is not None,
                             sizes=[] if source is None else [len(source)])).encode()
    request = struct.pack(">I", len(header)) + header + (source or b"")
    response = subprocess.check_output([office], input=request, timeout=15, cwd="/",
                                       env={"DOTNET_EnableDiagnostics": "0"})
    length, = struct.unpack(">I", response[:4])
    meta = json.loads(response[4:4 + length])
    body = response[4 + length:]
    if reject:
        assert meta.get("error") in ("invalid", "limit", "denied") and not body, meta
        return
    assert meta.get("size") == len(body) and bool(body) != read, meta
    return meta["result"], body


def modified(source, path, transform):
    dest = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(source)) as original, zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as draft:
        assert path in original.namelist()
        for name in original.namelist():
            part = original.read(name)
            draft.writestr(name, transform(part) if path == name else part)
    return dest.getvalue()


def change(address, value):
    return dict(op="set", sheet="Calc", address=address,
                type="formula" if isinstance(value, str) else "number", value=value)


def test_book():
    return invoke(dict(sheet="Calc", range="A1:A4", edits=[
        dict(op="addSheet", sheet="Calc"), change("A4", "(A3+1)*2"),
        change("A3", "SUM(A1:A2)"), change("A1", 2), change("A2", 3),
        dict(op="addSheet", sheet="Details"),
        dict(op="append", sheet="Details", rows=[[
            dict(type="date", value="2026-04-01"), dict(type="text", value="0007"),
            dict(type="text", value="=1+1"), dict(type="money", value=3.25)]])]))


def cells(result):
    return {c["address"]: c for c in result["cells"]}


class Workbook(unittest.TestCase):
    def test_formula_and_preservation(self):
        before, source = test_book()
        self.assertEqual(cells(before)["A3"]["value"], "5")
        self.assertEqual(cells(before)["A4"]["value"], "12")
        _, saved = invoke(dict(sheet="Calc", range="A1:A4", edits=[change("A2", 7)]), source)
        after = cells(invoke(dict(sheet="Calc", range="A1:A4"), saved, read=True)[0])
        self.assertEqual(after["A3"]["value"], "9")
        self.assertEqual(after["A4"]["value"], "20")
        details = cells(invoke(dict(sheet="Details", range="A1:D1"), saved, read=True)[0])
        self.assertEqual(details["A1"]["format"], "yyyy-mm-dd")
        self.assertEqual(details["A1"]["value"], "2026-04-01")
        self.assertEqual(details["B1"]["value"], "0007")
        self.assertEqual(details["C1"]["value"], "=1+1")
        self.assertEqual(details["C1"]["formula"], "")
        self.assertEqual(details["D1"]["type"], "money")
        with zipfile.ZipFile(io.BytesIO(saved)) as z, zipfile.ZipFile(io.BytesIO(source)) as old:
            self.assertEqual(z.read("xl/worksheets/sheet2.xml"), old.read("xl/worksheets/sheet2.xml"))
            tab = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
            self.assertEqual(tab.find(".//{*}c[@r='A3']/{*}v").text, "9")

    def test_stale_unknown(self):
        _, source = test_book()
        target = "xl/worksheets/sheet1.xml"
        other = modified(source, target, lambda b: b.replace(b"SUM(A1:A2)", b"AVERAGE(A1:A2)"))
        before = invoke({"range": "A1:A4"}, other, read=True)[0]
        self.assertEqual(before["pending"], 2)
        self.assertEqual(cells(before)["A3"]["status"], "pending")
        self.assertEqual(cells(before)["A3"]["value"], "")
        _, saved = invoke({"edits": [change("A2", 7)]}, other)
        with zipfile.ZipFile(io.BytesIO(saved)) as z:
            tab = ET.fromstring(z.read(target))
            self.assertEqual(tab.find(".//{*}c[@r='A3']/{*}f").text, "AVERAGE(A1:A2)")
            for row in ("A3", "A4"):
                self.assertIsNone(tab.find(f".//{{*}}c[@r='{row}']/{{*}}v"))

    def test_summary_and_chart(self):
        _, data = invoke(expenses)
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            sheet = ET.fromstring(z.read("xl/worksheets/sheet3.xml"))
            self.assertEqual([c.text for c in sheet.findall(".//{*}t")][-2:],
                             ["2026-04 / Food", "2026-05 / Food"])
            self.assertEqual([c.text for c in sheet.findall(".//{*}v")], ["1.25", "2.25"])
            chart = ET.fromstring(z.read("xl/charts/chart1.xml"))
            self.assertEqual([c.text for c in chart.findall(".//{*}f")],
                             ["'Totals'!$A$2:$A$3", "'Totals'!$B$2:$B$3"])
            self.assertEqual(chart.find(".//{*}title//{*}t").text, "Expenses")

    def test_clean_sort_filter(self):
        rows = [[dict(type="text", value=label), dict(type="number", value=n)]
                for label, n in [(" A ", 2), (" B ", 1)]]
        book, source = invoke({"edits": [dict(op="append", sheet="Sheet1", rows=rows),
                                         dict(op="trim", sheet="Sheet1", range="A1:A2"),
                                         dict(op="sort", sheet="Sheet1", range="A1:B2", column="B")]})
        self.assertEqual([c["value"] for c in book["cells"]], ["B", "1", "A", "2"])
        filtered, _ = invoke({"filter": {"column": "A", "equals": "A"}}, source, read=True)
        self.assertEqual(list(cells(filtered)), ["A2", "B2"])
        invoke({"edits": [dict(op="sort", sheet="Sheet1", range="B1:B2", column="B")]}, source, reject=True)

    def test_invalid(self):
        _, source = test_book()
        for edit in [change("A1", "A3"), change("A2", "AVERAGE(A1:A2)"), change("A2", "1/0"),
                     {**change("A2", 8), "path": "other"}, {**change("A1", 2), "value": "2"},
                     dict(op="sort", sheet="Calc", range="A1:A4", column="A")]:
            with self.subTest(edit=edit):
                invoke({"edits": [edit]}, source, reject=True)
        invoke({"range": "A1:Z200"}, source, read=True, reject=True)
        invoke({"range": "A1"}, b"wrong format", read=True, reject=True)
        macro = modified(source, "[Content_Types].xml",
                         lambda b: b.replace(b"openxmlformats-officedocument.spreadsheetml.sheet.main+xml",
                                             b"ms-excel.sheet.macroEnabled.main+xml"))
        invoke({"range": "A1"}, macro, read=True, reject=True)

        def protect(part):
            tab = ET.fromstring(part)
            ET.SubElement(tab, main + "sheetProtection", sheet="1")
            return ET.tostring(tab)
        protected = modified(source, "xl/worksheets/sheet1.xml", protect)
        self.assertTrue(invoke({}, protected, read=True)[0]["protected"])
        invoke({"edits": [change("A1", 42)]}, protected, reject=True)


if __name__ == "__main__":
    unittest.main()
