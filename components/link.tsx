"use client"

import NextLink, { useLinkStatus } from "next/link"
import type { ComponentProps } from "react"

import { addressIn, type PageAddress } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

export interface LinkProps extends Omit<ComponentProps<typeof NextLink>, "href"> {
  href: PageAddress
}

/** Inside a link: whether its page is on the way. */
export { useLinkStatus }

/** A link to one of our pages, which stays in the language of the visitor. */
export function Link({ href, ...props }: LinkProps) {
  return <NextLink href={addressIn(useLocale(), href)} {...props} />
}
