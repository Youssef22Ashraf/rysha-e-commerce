"use client"

import { Search } from "lucide-react"

import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { SEARCH_FIELD } from "@/lib/pages"
import { useText } from "@/lib/use-locale"

/** Goes to the search field of the shop. */
export function SearchLink() {
  return (
    <Button asChild variant="ghost" size="icon" className="max-sm:hidden">
      <Link href={`/shop#${SEARCH_FIELD}`} aria-label={useText(sharedText).search} onNavigate={stayInTheShop}>
        <Search />
      </Link>
    </Button>
  )
}

/** Someone who is in the shop already keeps the choices, and only moves to the field. */
function stayInTheShop(event: { preventDefault: () => void }) {
  const field = document.getElementById(SEARCH_FIELD)
  if (!field) return
  event.preventDefault()
  field.focus()
}
