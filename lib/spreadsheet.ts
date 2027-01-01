import { crc32, deflateRawSync } from "node:zlib"

import type { Day } from "@/core/period"

/** Amounts are whole piastres or cents, and days stay days, so Excel can add up, sort and filter them. */
export type Cell = string | number | null | { readonly amount: number } | { readonly day: Day }

export interface Sheet {
  readonly name: string
  readonly isRightToLeft: boolean
  readonly head: readonly string[]
  readonly rows: readonly (readonly Cell[])[]
}

/*
 * A real Excel file, and not a CSV: Excel reads a CSV in another way on every computer, and on an Arabic one everything
 * ends up in the first column. Here a text is always a text, so nothing that a customer typed can run as a formula.
 * An .xlsx file is a ZIP with a few XML files, which is little enough to write it without a package.
 */

const xml = (text: string): string =>
  text
    // XML refuses these characters, and nobody can see them.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

const start = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
const office = "http://schemas.openxmlformats.org"
const inFolder = `${office}/officeDocument/2006/relationships`

/** The places of the styles in `styles`. */
const style = { plain: 0, head: 1, day: 2, amount: 3 } as const

const styles = `${start}<styleSheet xmlns="${office}/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>
</styleSheet>`

/** The first columns are A to Z, and then AA, AB and so on. */
export function columnName(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26))
  return index < 26 ? letter : columnName(Math.floor(index / 26) - 1) + letter
}

/** Excel counts the days since the end of 1899. */
const dayNumber = (day: Day): number => (Date.parse(day) - Date.UTC(1899, 11, 30)) / 86_400_000

function cell(value: Cell, place: string, textStyle: number): string {
  if (value === null || value === "") return ""
  if (typeof value === "string") {
    return `<c r="${place}" s="${textStyle}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`
  }
  if (typeof value === "number") return `<c r="${place}"><v>${value}</v></c>`
  if ("day" in value) return `<c r="${place}" s="${style.day}"><v>${dayNumber(value.day)}</v></c>`
  return `<c r="${place}" s="${style.amount}"><v>${value.amount / 100}</v></c>`
}

const row = (cells: readonly Cell[], index: number, textStyle: number): string =>
  `<row r="${index + 1}">${cells.map((value, column) => cell(value, `${columnName(column)}${index + 1}`, textStyle)).join("")}</row>`

/** Wide enough for the longest text, up to a limit. Days and amounts need about twelve signs. */
const widthOf = (cells: readonly Cell[]): number =>
  cells.reduce<number>(
    (width, value) => Math.max(width, Math.min(44, typeof value === "string" ? value.length + 4 : 14)),
    10,
  )

function worksheet({ isRightToLeft, head, rows }: Sheet): string {
  const last = `${columnName(head.length - 1)}${rows.length + 1}`
  const widths = head.map((name, column) => widthOf([name, ...rows.map((cells) => cells[column] ?? null)]))
  return `${start}<worksheet xmlns="${office}/spreadsheetml/2006/main">
<sheetViews><sheetView ${isRightToLeft ? 'rightToLeft="1" ' : ""}workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("")}</cols>
<sheetData>${row(head, 0, style.head)}${rows.map((cells, index) => row(cells, index + 1, style.plain)).join("")}</sheetData>
<autoFilter ref="A1:${last}"/>
</worksheet>`
}

const files = (sheet: Sheet): Readonly<Record<string, string>> => ({
  "[Content_Types].xml": `${start}<Types xmlns="${office}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
  "_rels/.rels": `${start}<Relationships xmlns="${office}/package/2006/relationships"><Relationship Id="rId1" Type="${inFolder}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  "xl/workbook.xml": `${start}<workbook xmlns="${office}/spreadsheetml/2006/main" xmlns:r="${inFolder}"><sheets><sheet name="${xml(sheet.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  "xl/_rels/workbook.xml.rels": `${start}<Relationships xmlns="${office}/package/2006/relationships"><Relationship Id="rId1" Type="${inFolder}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${inFolder}/styles" Target="styles.xml"/></Relationships>`,
  "xl/styles.xml": styles,
  "xl/worksheets/sheet1.xml": worksheet(sheet),
})

/** What a ZIP says about a file, twice: before the file, and in the list at the end. */
function entry(name: Buffer, data: Buffer, packed: Buffer): Buffer {
  const about = Buffer.alloc(26)
  about.writeUInt16LE(20, 0) // The version that can unpack it.
  about.writeUInt16LE(0x0800, 2) // The name is UTF-8.
  about.writeUInt16LE(8, 4) // Packed with deflate.
  about.writeUInt16LE(0x0021, 8) // 1 January 1980, so the same table always gives the same file.
  about.writeUInt32LE(crc32(data), 10)
  about.writeUInt32LE(packed.length, 14)
  about.writeUInt32LE(data.length, 18)
  about.writeUInt16LE(name.length, 22)
  return about
}

function zip(contents: Readonly<Record<string, string>>): Uint8Array<ArrayBuffer> {
  const parts: Buffer[] = []
  const list: Buffer[] = []
  let place = 0
  for (const [path, text] of Object.entries(contents)) {
    const [name, data] = [Buffer.from(path), Buffer.from(text)]
    const packed = deflateRawSync(data)
    const about = entry(name, data, packed)
    const before = Buffer.concat([Buffer.from("PK\u0003\u0004"), about, name])
    const inList = Buffer.alloc(14)
    inList.writeUInt32LE(place, 10)
    list.push(Buffer.concat([Buffer.from("PK\u0001\u0002"), Buffer.from([20, 0]), about, inList, name]))
    parts.push(before, packed)
    place += before.length + packed.length
  }
  const index = Buffer.concat(list)
  const end = Buffer.alloc(18)
  end.writeUInt16LE(list.length, 4)
  end.writeUInt16LE(list.length, 6)
  end.writeUInt32LE(index.length, 8)
  end.writeUInt32LE(place, 12)
  return Uint8Array.from(Buffer.concat([...parts, index, Buffer.from("PK\u0005\u0006"), end]))
}

/** One table as a file that Excel, Google Sheets, LibreOffice and Power BI open. */
export const toSpreadsheet = (sheet: Sheet): Uint8Array<ArrayBuffer> => zip(files(sheet))
