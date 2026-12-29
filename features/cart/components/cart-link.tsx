"use client"

import { ShoppingCart } from "lucide-react"

import { Link } from "@/components/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { countPieces } from "@/core/cart"
import { pieceText } from "@/features/catalog/text"
import { useLocale } from "@/lib/use-locale"

import { useCartLines } from "../cart-store"
import { cartText } from "../text"

export function CartLink() {
  const locale = useLocale()
  const pieces = countPieces(useCartLines() ?? [])
  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link href="/cart" scroll={false} aria-label={cartText[locale].link(pieceText[locale].pieces(pieces))}>
        <ShoppingCart />
        {pieces > 0 ? <Badge className="absolute end-0 top-0 h-5 min-w-5 px-1.5">{pieces}</Badge> : null}
      </Link>
    </Button>
  )
}
