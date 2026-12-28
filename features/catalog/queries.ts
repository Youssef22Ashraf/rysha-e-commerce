import type { CollectionSlug, Product } from "@/core/product"

import { collections, type Collection } from "./collections"
import { sampleProducts } from "./sample-products"

/*
 * Pages ask these functions for pieces and never read the data themselves.
 * When the database arrives, only this file changes.
 */

interface ProductQuery {
  collection?: CollectionSlug
  featured?: boolean
}

export async function getProducts({ collection, featured }: ProductQuery = {}): Promise<readonly Product[]> {
  return sampleProducts.filter(
    (product) =>
      (collection === undefined || product.collection === collection) &&
      (featured === undefined || Boolean(product.isFeatured) === featured),
  )
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return sampleProducts.find((product) => product.slug === slug)
}

/** The piece that a customer can order with a name in it. */
export async function getCartouchePiece(): Promise<Product | undefined> {
  return sampleProducts.find(({ hasCartouche }) => hasCartouche)
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<readonly Product[]> {
  const sameCollection = await getProducts({ collection: product.collection })
  return sameCollection.filter(({ slug }) => slug !== product.slug).slice(0, limit)
}

export async function getCollections(): Promise<readonly Collection[]> {
  return collections
}

export async function getCollection(slug: string): Promise<Collection | undefined> {
  return collections.find((collection) => collection.slug === slug)
}
