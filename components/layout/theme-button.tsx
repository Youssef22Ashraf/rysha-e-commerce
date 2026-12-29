"use client"

import { Moon, Sun } from "lucide-react"

import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { switchTheme } from "@/lib/theme"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

interface ThemeButtonProps {
  /** Shows only the moon or the sun. */
  isIcon?: boolean
  className?: string
}

/** Offers the other theme. The page has its theme before React starts, so CSS chooses the words and the picture. */
export function ThemeButton({ isIcon = false, className }: ThemeButtonProps) {
  const { darkTheme, lightTheme } = useText(sharedText)
  return (
    <Button
      type="button"
      variant="ghost"
      size={isIcon ? "icon" : "md"}
      onClick={switchTheme}
      className={className}
    >
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="not-dark:hidden" />
      <span className={cn("dark:hidden", isIcon && "sr-only")}>{darkTheme}</span>
      <span className={cn("not-dark:hidden", isIcon && "sr-only")}>{lightTheme}</span>
    </Button>
  )
}
