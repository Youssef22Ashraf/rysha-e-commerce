import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/lib/use-locale"

import { cartText } from "../text"

export function EmptyCart() {
  const locale = useLocale()
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">{cartText[locale].empty}</p>
      <Button asChild>
        <Link href="/shop">{sharedText[locale].seeAllPieces}</Link>
      </Button>
    </div>
  )
}
