import Image from "next/image"

import { cn } from "@/lib/utils"
import wingedSun from "@/public/images/winged-sun.svg"

import styles from "./winged-sun.module.css"

interface WingedSunProps {
  /** Whether it is one of the first things on its page. Otherwise it waits for the visitor to scroll to it. */
  isAtTop: boolean
  className?: string
}

/** The sun with wings and two cobras, as it stands above the gates of Egyptian temples. */
export function WingedSun({ isAtTop, className }: WingedSunProps) {
  return (
    <Image
      src={wingedSun}
      alt=""
      loading={isAtTop ? "eager" : "lazy"}
      className={cn(isAtTop ? styles.opens : styles["opens-in-view"], className)}
    />
  )
}
