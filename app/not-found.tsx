import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className="page-width py-24 text-center">
      <h1 className="text-3xl md:text-4xl">We could not find this page</h1>
      <p className="mt-4 mb-8 text-muted-foreground">
        The address may be wrong, or the piece may no longer be for sale.
      </p>
      <Button asChild>
        <Link href="/shop">See all pieces</Link>
      </Button>
    </div>
  )
}
