import { inflateRawSync } from "node:zlib"

import { expect, it } from "vitest"

import { columnName, toSpreadsheet } from "./spreadsheet"

/** Reads the files out of a ZIP again, in the way that the list at its end describes them. */
function unzip(file: Uint8Array): Record<string, string> {
  const data = Buffer.from(file)
  const end = data.lastIndexOf("PK\u0005\u0006", undefined, "latin1")
  const found: Record<string, string> = {}
  let place = data.readUInt32LE(end + 16)
  for (let count = data.readUInt16LE(end + 10); count > 0; count--) {
    const nameLength = data.readUInt16LE(place + 28)
    const name = data.toString("utf8", place + 46, place + 46 + nameLength)
    const start = data.readUInt32LE(place + 42)
    const from = start + 30 + data.readUInt16LE(start + 26)
    found[name] = inflateRawSync(data.subarray(from, from + data.readUInt32LE(place + 20))).toString("utf8")
    place += 46 + nameLength
  }
  return found
}

const sheetOf = (isRightToLeft: boolean) =>
  unzip(
    toSpreadsheet({
      name: "الطلبات",
      isRightToLeft,
      head: ["Customer", "Day", "Total", "Pieces"],
      rows: [
        ['=HYPERLINK("x") <b>&\u0001', { day: "2027-01-01" }, { amount: -1_050_75 }, 3],
        ["سارة", null, { amount: 0 }, null],
      ],
    }),
  )

it("writes numbers as numbers, days as days, and every text only as text", () => {
  const files = sheetOf(false)
  const sheet = files["xl/worksheets/sheet1.xml"] ?? ""
  expect(sheet).toContain('=HYPERLINK("x") &lt;b&gt;&amp;</t>')
  expect(sheet).not.toContain("<f>")
  // 1 January 2027 is day 46388 for Excel.
  expect(sheet).toContain(
    '<c r="B2" s="2"><v>46388</v></c><c r="C2" s="3"><v>-1050.75</v></c><c r="D2"><v>3</v></c>',
  )
  expect(sheet).toContain('<row r="3"><c r="A3" s="0" t="inlineStr">')
  expect(sheet).toContain('<autoFilter ref="A1:D3"/>')
  expect(files["xl/workbook.xml"]).toContain('name="الطلبات"')
  expect(Object.keys(files)).toContain("[Content_Types].xml")
})

it("reads from right to left in Arabic", () => {
  expect(sheetOf(true)["xl/worksheets/sheet1.xml"]).toContain('rightToLeft="1"')
  expect(sheetOf(false)["xl/worksheets/sheet1.xml"]).not.toContain("rightToLeft")
})

it("counts the columns like Excel", () => {
  expect([0, 25, 26, 51, 52, 701, 702].map(columnName)).toEqual(["A", "Z", "AA", "AZ", "BA", "ZZ", "AAA"])
})
