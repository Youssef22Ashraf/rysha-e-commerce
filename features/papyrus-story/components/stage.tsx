import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { cn } from "@/lib/utils"

import { Basin, Waves } from "../drawings/basin"
import { Marsh } from "../drawings/marsh"
import { Picture, Stencils } from "../drawings/picture"
import { Drops, Press } from "../drawings/press"
import { Stem } from "../drawings/stem"
import styles from "./stage.module.css"

const layer = { viewBox: "0 0 480 600", className: "absolute inset-0 size-full overflow-visible" }

/** Everything that appears in the story, in one place. Until the story starts, only the marsh is visible. */
export function Stage() {
  return (
    <div aria-hidden="true" className={cn("relative", styles.stage)}>
      <svg {...layer}>
        <Marsh />
        <Basin />
      </svg>
      <PapyrusSheet
        data-part="sheet"
        strips={[8, 10]}
        seed={4}
        className={cn("absolute inset-x-[14.6%] inset-y-[13.3%]", styles.sheet)}
      />
      <svg {...layer}>
        <Picture />
        <Stencils />
        <Waves />
        <Stem />
        <Drops />
        <Press />
      </svg>
    </div>
  )
}
