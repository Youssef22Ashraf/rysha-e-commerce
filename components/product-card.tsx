import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/types/product"

interface ProductCardProps {
  product: Product
}

const ProductCard = ({ product }: ProductCardProps) => {
  return (
    <Link href={`/product/${product.slug}`}>
      <Card className="overflow-hidden h-full transition-all hover:shadow-md">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
          {product.isNew && <Badge className="absolute top-2 right-2 bg-gold hover:bg-gold/90">New</Badge>}
        </div>
        <CardContent className="pt-4">
          <h3 className="font-medium text-lg line-clamp-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">Artist: {product.artist}</p>
        </CardContent>
        <CardFooter className="flex justify-between items-center pt-0">
          <p className="font-medium">${product.price.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">{product.sizes.length} sizes</p>
        </CardFooter>
      </Card>
    </Link>
  )
}

export default ProductCard
