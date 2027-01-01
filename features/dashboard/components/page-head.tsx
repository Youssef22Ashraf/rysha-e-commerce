import type { ReactNode } from "react"

interface PageHeadProps {
  title: ReactNode
  text?: ReactNode
  /** Buttons for the whole page. */
  children?: ReactNode
}

export const PageHead = ({ title, text, children }: PageHeadProps) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div className="min-w-0">
      <h1>{title}</h1>
      {text && <div className="mt-1.5 max-w-prose text-muted-foreground">{text}</div>}
    </div>
    {children && <div className="flex flex-wrap gap-3">{children}</div>}
  </div>
)
