import Link from "next/link"

import { Button } from "@/components/ui/button"

export function EmptyCart() {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">Your cart is empty.</p>
      <Button asChild>
        <Link href="/shop">See all pieces</Link>
      </Button>
    </div>
  )
}
