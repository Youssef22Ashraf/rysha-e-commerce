"use client"

import { Table2 } from "lucide-react"
import { useId, useState, type ReactNode } from "react"

import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

export const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <section className={cn("min-w-0 rounded-lg border bg-card p-4 sm:p-5", className)}>{children}</section>
)

interface ChartPanelProps {
  title: string
  /** One sentence that says what the numbers are. */
  explanation?: ReactNode
  /** The names of the colours, for two or more series. */
  legend?: readonly { readonly name: string; readonly colour: string; readonly isLine?: boolean }[]
  /** The same numbers as a table, for everybody who reads tables better than charts. */
  table?: { readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }
  className?: string
  children: ReactNode
}

/** A chart with its title, its colours, and the same numbers as a table. */
export function ChartPanel({ title, explanation, legend, table, className, children }: ChartPanelProps) {
  const words = useText(sharedText)
  const [isTable, setIsTable] = useState(false)
  const id = useId()
  return (
    <Panel className={className}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id}>{title}</h2>
          {explanation && <p className="mt-1 text-sm text-muted-foreground">{explanation}</p>}
        </div>
        {table && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-me-2 -mt-2"
            aria-pressed={isTable}
            aria-label={`${words.showTable}: ${title}`}
            title={isTable ? words.showChart : words.showTable}
            onClick={() => setIsTable(!isTable)}
          >
            <Table2 aria-hidden="true" />
          </Button>
        )}
      </div>
      {legend && !isTable && (
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {legend.map(({ name, colour, isLine }) => (
            <li key={name} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn("shrink-0", isLine ? "h-0.5 w-4" : "size-3 rounded-[2px]")}
                style={{ backgroundColor: colour }}
              />
              {name}
            </li>
          ))}
        </ul>
      )}
      {isTable && table ? (
        // The list can be long, so it scrolls, also with the keyboard.
        <div className="max-h-80 overflow-auto" tabIndex={0} role="region" aria-labelledby={id}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b">
                {table.head.map((name, index) => (
                  <th
                    key={name}
                    scope="col"
                    className={cn("py-2 pe-4 font-medium last:pe-0", index > 0 ? "text-end" : "text-start")}
                  >
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, place) => (
                <tr key={place} className="border-b last:border-0">
                  {row.map((text, index) =>
                    index === 0 ? (
                      <th key={index} scope="row" className="py-2 pe-4 text-start font-normal">
                        {text}
                      </th>
                    ) : (
                      <td key={index} className="py-2 pe-4 text-end tabular-nums last:pe-0">
                        {text}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </Panel>
  )
}
