"use client"

import type { ComponentProps } from "react"

import { InstagramIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { instagram } from "@/lib/site"
import { useText } from "@/lib/use-locale"

import { sharedText } from "./text"

type InstagramButtonProps = Omit<ComponentProps<typeof Button>, "asChild">

export function InstagramButton({ children, ...props }: InstagramButtonProps) {
  const { messageUs } = useText(sharedText)
  return (
    <Button asChild {...props}>
      <a href={instagram.url} target="_blank" rel="noopener noreferrer">
        <InstagramIcon />
        {children ?? messageUs}
      </a>
    </Button>
  )
}
