import type { ComponentProps } from "react"

import { InstagramIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { site } from "@/lib/site"

type InstagramButtonProps = Omit<ComponentProps<typeof Button>, "asChild">

export function InstagramButton({ children = "Message us on Instagram", ...props }: InstagramButtonProps) {
  return (
    <Button asChild {...props}>
      <a href={site.instagram.url} target="_blank" rel="noopener noreferrer">
        <InstagramIcon />
        {children}
      </a>
    </Button>
  )
}
