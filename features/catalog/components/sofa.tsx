import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/** A sofa of 200 by 84 centimetres, drawn in the same unit. */
export function Sofa({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="-1 -1 202 86"
      aria-hidden="true"
      fill="none"
      strokeWidth="1.3"
      strokeLinejoin="round"
      className={cn("stroke-ink", className)}
      {...props}
    >
      <path className="fill-ink" d="M20 74h7l-2 10h-3zM173 74h7l-2 10h-3z" />
      <rect className="fill-leaf" x="14" y="0" width="172" height="68" rx="10" />
      <path d="M100 0v44" />
      <rect className="fill-ochre" x="34" y="14" width="32" height="32" rx="4" transform="rotate(-9 50 30)" />
      <rect className="fill-clay" x="136" y="14" width="32" height="32" rx="4" transform="rotate(8 152 30)" />
      <rect className="fill-leaf" x="16" y="60" width="168" height="15" rx="3" />
      <rect className="fill-leaf" x="20" y="43" width="80" height="19" rx="6" />
      <rect className="fill-leaf" x="100" y="43" width="80" height="19" rx="6" />
      <rect className="fill-leaf" x="0" y="24" width="24" height="52" rx="10" />
      <rect className="fill-leaf" x="176" y="24" width="24" height="52" rx="10" />
    </svg>
  )
}
