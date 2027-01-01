type Cell = string | number | null

/** Excel and Power BI run a text that starts like this as a formula, and customers can type anything. */
const formula = /^[=+\-@\t\r]/

function cell(value: Cell): string {
  if (value === null) return ""
  if (typeof value === "number") return String(value)
  const safe = formula.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** A table as a file that Excel, Google Sheets and Power BI open. The mark at the start keeps Arabic letters right. */
export const toCsv = (rows: readonly (readonly Cell[])[]): string =>
  `\ufeff${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`
