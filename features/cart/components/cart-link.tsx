"use client"

import { ShoppingCart } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { countPieces } from "@/core/cart"
import { pieceCount } from "@/core/product"

import { useCartLines } from "../cart-store"

export function CartLink() {
  const pieces = countPieces(useCartLines() ?? [])
  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link href="/cart" aria-label={`Cart, ${pieceCount(pieces)}`}>
        <ShoppingCart />
        {pieces > 0 ? <Badge className="absolute top-0 right-0 h-5 min-w-5 px-1.5">{pieces}</Badge> : null}
      </Link>
    </Button>
  )
}
