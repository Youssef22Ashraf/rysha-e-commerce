import { placesOf, type CollectionSlug, type Product } from "@/core/product"
import type { SearchResult } from "@/core/search"
import { getLocale } from "@/lib/get-locale"

import { collectionsIn, type Collection } from "./collections"
import { sampleProducts, sampleSlugs, searchSamples } from "./sample-products"

/*
 * Pages ask these functions for pieces, in the language of the page, and never read the data themselves.
 * When the database arrives, only this file changes.
 */

interface ProductQuery {
  collection?: CollectionSlug
  featured?: boolean
}

export async function getProducts({ collection, featured }: ProductQuery = {}): Promise<readonly Product[]> {
  return sampleProducts(await getLocale()).filter(
    (product) =>
      (collection === undefined || product.collection === collection) &&
      (featured === undefined || Boolean(product.isFeatured) === featured),
  )
}

/** Finds words in every language, whatever the language of the page. Without words, it finds every piece. */
export async function searchProducts(words: string): Promise<SearchResult<Product>> {
  return searchSamples(words, await getLocale())
}

/** The addresses of all pieces. They are the same in every language. */
export async function getProductSlugs(): Promise<readonly string[]> {
  return sampleSlugs
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((product) => product.slug === slug)
}

/** The piece that a customer can order with a name in it. */
export async function getCartouchePiece(): Promise<Product | undefined> {
  return (await getProducts()).find(({ hasCartouche }) => hasCartouche)
}

/** Other pieces of the same art, as many as one row has places for. */
export async function getRelatedProducts(product: Product, places = 4): Promise<readonly Product[]> {
  const related: Product[] = []
  let free = places
  for (const other of await getProducts({ collection: product.collection })) {
    if (other.slug === product.slug || placesOf(other) > free) continue
    related.push(other)
    free -= placesOf(other)
  }
  return related
}

export async function getCollections(): Promise<readonly Collection[]> {
  return collectionsIn(await getLocale())
}

export async function getCollection(slug: string): Promise<Collection | undefined> {
  return (await getCollections()).find((collection) => collection.slug === slug)
}
