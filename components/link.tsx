"use client"

import NextLink from "next/link"
import type { ComponentProps } from "react"

import { addressIn, type PageAddress } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

export interface LinkProps extends Omit<ComponentProps<typeof NextLink>, "href"> {
  href: PageAddress
}

/** A link to one of our pages, which stays in the language of the visitor. */
export function Link({ href, ...props }: LinkProps) {
  return <NextLink href={addressIn(useLocale(), href)} {...props} />
}
