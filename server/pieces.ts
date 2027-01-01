import "server-only"

import { and, asc, eq, sql } from "drizzle-orm"

import { Refusal } from "@/core/problems"

import { category, piece, pieceSize } from "./db/schema"
import type { Reader, Transaction, Work } from "./gate"
import { found, onlyOne } from "./only-one"

export async function listCategories({ tx }: Pick<Reader, "tx">) {
  return await tx
    .select({
      id: category.id,
      slug: category.slug,
      nameEn: category.nameEn,
      nameAr: category.nameAr,
      colour: category.colour,
      active: category.active,
    })
    .from(category)
    .orderBy(asc(category.createdAt), asc(category.slug))
}

const pieceColumns = {
  id: piece.id,
  slug: piece.slug,
  categoryId: piece.categoryId,
  nameEn: piece.nameEn,
  nameAr: piece.nameAr,
  photo: piece.photo,
  takesName: piece.takesName,
  active: piece.active,
  version: piece.version,
}

const sizeColumns = {
  id: pieceSize.id,
  pieceId: pieceSize.pieceId,
  widthCm: pieceSize.widthCm,
  heightCm: pieceSize.heightCm,
  priceEgp: pieceSize.priceEgp,
  priceUsd: pieceSize.priceUsd,
  available: pieceSize.available,
  active: pieceSize.active,
}

const bySize = [asc(sql`${pieceSize.widthCm} * ${pieceSize.heightCm}`), asc(pieceSize.widthCm)]

/** All pieces with their sizes, the small ones first. */
export async function listPieces({ tx }: Pick<Reader, "tx">) {
  const pieces = await tx.select(pieceColumns).from(piece).orderBy(asc(piece.createdAt), asc(piece.slug))
  const sizes = await tx
    .select(sizeColumns)
    .from(pieceSize)
    .orderBy(...bySize)
  return pieces.map((one) => ({ ...one, sizes: sizes.filter(({ pieceId }) => pieceId === one.id) }))
}

export async function findPiece({ tx }: Reader, id: string) {
  const [one] = await tx.select(pieceColumns).from(piece).where(eq(piece.id, id))
  if (!one) return undefined
  const sizes = await tx
    .select(sizeColumns)
    .from(pieceSize)
    .where(eq(pieceSize.pieceId, id))
    .orderBy(...bySize)
  return { ...one, sizes }
}

/** An address for the website from the English name: "Eye of Horus" becomes eye-of-horus. */
const slugOf = (name: string) =>
  name
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "")

export interface CategoryInput {
  readonly id: string | null
  readonly nameEn: string
  readonly nameAr: string
  readonly active: boolean
}

export async function saveCategory({ tx, record }: Work, { id, nameEn, nameAr, active }: CategoryInput) {
  const categories = await listCategories({ tx })
  const isTaken = categories.some(
    (other) => other.id !== id && (other.nameEn === nameEn || other.nameAr === nameAr),
  )
  if (isTaken) throw new Refusal("name-taken")

  if (id === null) {
    const slug = slugOf(nameEn)
    if (!slug || categories.some((other) => other.slug === slug)) throw new Refusal("name-taken")
    // A category keeps its colour in every chart, so a new one takes a colour that nobody has.
    const colour = [1, 2, 3, 4, 5, 6].find((free) => categories.every((other) => other.colour !== free)) ?? 0
    const made = onlyOne(
      await tx
        .insert(category)
        .values({ slug, nameEn, nameAr, active, colour })
        .returning({ id: category.id }),
    )
    await record({ action: "category.new", id: made.id, subject: nameEn })
    return
  }
  const before = categories.find((other) => other.id === id)
  if (!before) throw new Refusal("not-found")
  onlyOne(
    await tx
      .update(category)
      .set({ nameEn, nameAr, active })
      .where(eq(category.id, id))
      .returning({ id: category.id }),
  )
  await record({
    action: "category.change",
    id,
    subject: nameEn,
    before: { nameEn: before.nameEn, nameAr: before.nameAr, active: before.active },
    after: { nameEn, nameAr, active },
  })
}

export interface SizeInput {
  readonly id: string | null
  readonly widthCm: number
  readonly heightCm: number
  readonly priceEgp: number | null
  readonly priceUsd: number | null
  readonly active: boolean
}

export interface PieceInput {
  readonly id: string | null
  readonly version: number
  readonly categoryId: string
  readonly nameEn: string
  readonly nameAr: string
  readonly takesName: boolean
  readonly active: boolean
  readonly sizes: readonly SizeInput[]
}

const sizeName = ({ widthCm, heightCm }: Pick<SizeInput, "widthCm" | "heightCm">) => `${widthCm}x${heightCm}`

/** Saves a piece with all its sizes and prices at once. Sizes are switched off and never deleted. */
export async function savePiece(work: Work, { id, version, sizes, ...details }: PieceInput) {
  const { tx, record, nothingNew } = work
  if (new Set(sizes.map(sizeName)).size < sizes.length) throw new Refusal("size-taken")
  const pieceId = id === null ? await createPiece(tx, details) : id
  if (id === null) {
    await record({ action: "piece.new", id: pieceId, subject: details.nameEn })
  } else {
    const before = found(await tx.select(pieceColumns).from(piece).where(eq(piece.id, id)))
    const categories = await listCategories({ tx })
    onlyOne(
      await tx
        .update(piece)
        .set({ ...details, version: sql`${piece.version} + 1`, updatedAt: new Date() })
        .where(and(eq(piece.id, id), eq(piece.version, version)))
        .returning({ id: piece.id }),
    )
    const written = ({ nameEn, nameAr, categoryId, takesName, active }: typeof details) => ({
      nameEn,
      nameAr,
      category: categories.find((one) => one.id === categoryId)?.nameEn ?? "",
      takesName,
      active,
    })
    const [was, is] = [written(before), written(details)]
    // Most of the time only a price changed, and that has a line of its own.
    if (JSON.stringify(was) === JSON.stringify(is)) nothingNew()
    else await record({ action: "piece.change", id, subject: details.nameEn, before: was, after: is })
  }
  for (const size of sizes) await saveSize(work, pieceId, details.nameEn, size)
  return { id: pieceId }
}

async function createPiece(
  tx: Transaction,
  details: Omit<PieceInput, "id" | "version" | "sizes">,
): Promise<string> {
  const slug = slugOf(details.nameEn)
  if (!slug) throw new Refusal("name-taken")
  const [made] = await tx
    .insert(piece)
    .values({ ...details, slug })
    .onConflictDoNothing({ target: piece.slug })
    .returning({ id: piece.id })
  if (!made) throw new Refusal("name-taken")
  return made.id
}

async function saveSize({ tx, record }: Work, pieceId: string, pieceName: string, size: SizeInput) {
  const { id, ...values } = size
  const subject = `${pieceName}, ${sizeName(size)}`
  if (id === null) {
    const [made] = await tx
      .insert(pieceSize)
      .values({ pieceId, ...values })
      .onConflictDoNothing()
      .returning({ id: pieceSize.id })
    if (!made) throw new Refusal("size-taken")
    await record({
      action: "size.new",
      id: made.id,
      subject,
      after: { priceEgp: size.priceEgp, priceUsd: size.priceUsd },
    })
    return
  }
  const [before] = await tx
    .select(sizeColumns)
    .from(pieceSize)
    .where(and(eq(pieceSize.id, id), eq(pieceSize.pieceId, pieceId)))
  if (!before) throw new Refusal("not-found")
  const { priceEgp, priceUsd, active } = values
  const isSame =
    before.priceEgp === priceEgp &&
    before.priceUsd === priceUsd &&
    before.active === active &&
    sizeName(before) === sizeName(size)
  if (isSame) return
  onlyOne(await tx.update(pieceSize).set(values).where(eq(pieceSize.id, id)).returning({ id: pieceSize.id }))
  await record({
    action: "size.change",
    id,
    subject,
    before: { priceEgp: before.priceEgp, priceUsd: before.priceUsd, active: before.active },
    after: { priceEgp, priceUsd, active },
  })
}

export interface StockInput {
  readonly sizeId: string
  /** The number that stood on the screen. */
  readonly from: number | null
  readonly to: number | null
}

/** After counting the shelf. It only works when nobody sold or counted in between. */
export async function setStock({ tx, record }: Work, { sizeId, from, to }: StockInput) {
  const rows = await tx
    .update(pieceSize)
    .set({ available: to })
    .where(and(eq(pieceSize.id, sizeId), sql`${pieceSize.available} is not distinct from ${from}::int`))
    .returning({ pieceId: pieceSize.pieceId, widthCm: pieceSize.widthCm, heightCm: pieceSize.heightCm })
  const size = onlyOne(rows)
  const [owner] = await tx.select({ nameEn: piece.nameEn }).from(piece).where(eq(piece.id, size.pieceId))
  await record({
    action: "stock.count",
    id: sizeId,
    subject: `${owner?.nameEn ?? ""}, ${sizeName(size)}`,
    before: { available: from },
    after: { available: to },
  })
}
