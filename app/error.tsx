"use client"

import { InstagramButton } from "@/components/instagram-button"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="page-width py-24 text-center">
      <h1 className="text-3xl md:text-4xl">Something went wrong</h1>
      <p className="mt-4 mb-8 text-muted-foreground">
        This is our fault, not yours. Your cart is safe. Try again, or write to us.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
        <InstagramButton variant="outline" />
      </div>
    </div>
  )
}
