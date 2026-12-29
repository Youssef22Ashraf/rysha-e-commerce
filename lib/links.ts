import type { Route } from "next"

export interface PageLink {
  readonly label: string
  readonly href: Route
}

/** A link to one of our pages. The address is checked, so linking to a missing page fails the type check. */
export const pageLink = <Path extends string>(label: string, href: Route<Path>): PageLink => ({
  label,
  href: href as Route,
})
