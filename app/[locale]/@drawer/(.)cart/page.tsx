import { CartDrawer } from "@/features/cart/components/cart-drawer"
import { CartView } from "@/features/cart/components/cart-view"
import { getProducts } from "@/features/catalog/queries"

/** Opening the cart from another page unrolls it over that page. A refresh or a direct link opens app/[locale]/cart. */
export default async function CartDrawerPage() {
  return (
    <CartDrawer>
      <CartView products={await getProducts()} />
    </CartDrawer>
  )
}
