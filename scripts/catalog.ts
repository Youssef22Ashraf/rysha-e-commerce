import type { Client } from "pg"

import { collectionsIn } from "@/features/catalog/collections"
import { sampleProducts } from "@/features/catalog/sample-products"

/** What the shop sells besides its collections. Certificates and invitations are made for each customer. */
const madeToOrder = [
  { slug: "certificates", nameEn: "Certificates", nameAr: "الشهادات" },
  { slug: "invitations", nameEn: "Invitations", nameAr: "الدعوات" },
]

/** An example price in piastres. Real prices only come from the owners. */
const examplePrice = (widthCm: number, heightCm: number) =>
  Math.round((180 + widthCm * heightCm * 0.42) / 50) * 50 * 100

/**
 * Copies the categories and the pieces of the website into an empty database. The prices of the website are samples, so
 * the real shop gets the pieces without a price.
 */
export async function copyCatalog(owner: Client, { withExamplePrices = false } = {}): Promise<number> {
  const { rows } = await owner.query<{ count: number }>("SELECT count(*)::int AS count FROM category")
  if (rows[0]?.count !== 0) return 0

  const arabicCollections = collectionsIn("ar")
  const categories = [
    ...collectionsIn("en").map(({ slug, name }) => ({
      slug,
      nameEn: name,
      nameAr: arabicCollections.find((other) => other.slug === slug)?.name ?? name,
    })),
    ...madeToOrder,
  ]
  const arabicPieces = sampleProducts("ar")
  const pieces = sampleProducts("en")

  await owner.query("BEGIN ISOLATION LEVEL SERIALIZABLE")
  try {
    for (const [index, { slug, nameEn, nameAr }] of categories.entries()) {
      await owner.query(
        `INSERT INTO category (slug, name_en, name_ar, colour, created_at)
         VALUES ($1, $2, $3, $4::int, now() + $4::int * interval '1 millisecond')`,
        [slug, nameEn, nameAr, index + 1],
      )
    }
    for (const [index, { slug, name, collection, hasCartouche, photo, sizes }] of pieces.entries()) {
      const nameAr = arabicPieces.find((other) => other.slug === slug)?.name ?? name
      const made = await owner.query<{ id: string }>(
        `INSERT INTO piece (slug, category_id, name_en, name_ar, photo, takes_name, created_at)
         SELECT $1, id, $3, $4, $5, $6, now() + $7::int * interval '1 millisecond' FROM category WHERE slug = $2
         RETURNING id`,
        [slug, collection, name, nameAr, photo?.src ?? null, hasCartouche ?? false, index],
      )
      const id = made.rows[0]?.id
      for (const { widthCm, heightCm, price } of sizes) {
        const prices = withExamplePrices ? [examplePrice(widthCm, heightCm), price.amount] : [null, null]
        await owner.query(
          "INSERT INTO piece_size (piece_id, width_cm, height_cm, price_egp, price_usd) VALUES ($1, $2, $3, $4, $5)",
          [id, widthCm, heightCm, ...prices],
        )
      }
      await owner.query(
        "INSERT INTO audit_log (source, action, subject_id, subject) VALUES ('script', 'piece.new', $1, $2)",
        [id, name],
      )
    }
    await owner.query("COMMIT")
  } catch (error) {
    await owner.query("ROLLBACK")
    throw error
  }
  return pieces.length
}
