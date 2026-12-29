import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import styles from "./unrolling-sheet.module.css"

interface UnrollingSheetProps extends ComponentProps<"div"> {
  /** A drawer opens from the end of the screen to its start. A sheet on the page opens down. */
  to: "start" | "down"
}

/**
 * Opens a papyrus sheet the way a real roll opens: the words stay in place, and the roll uncovers them. A thin roll of
 * 1.5rem stays at the front edge, so leave room for it inside the sheet.
 */
export function UnrollingSheet({ to, className, children, ...props }: UnrollingSheetProps) {
  return (
    <div className={cn(styles.sheet, styles[to], className)} {...props}>
      <div className={styles.paper}>{children}</div>
      <div aria-hidden="true" className={styles.curl} />
      <div aria-hidden="true" className={styles.roll}>
        <div className={styles.back} />
      </div>
    </div>
  )
}
