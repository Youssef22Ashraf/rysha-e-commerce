import { sql } from "drizzle-orm"
import { boolean, check, index, integer, pgTable, smallint, text, unique, uuid } from "drizzle-orm/pg-core"

import { id, moment } from "../columns"

/** Pharaonic art, Islamic art, certificates and whatever the shop adds later. */
export const category = pgTable(
  "category",
  {
    id: id(),
    slug: text().notNull().unique(),
    nameEn: text().notNull(),
    nameAr: text().notNull(),
    /** The colour of the category in every chart, from 1 to 6. Later categories are grey, which is 0. */
    colour: smallint().notNull(),
    active: boolean().notNull().default(true),
    createdAt: moment().notNull().defaultNow(),
  },
  (table) => [
    check("category_slug", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("category_names", sql`${table.nameEn} <> '' and ${table.nameAr} <> ''`),
    check("category_colour", sql`${table.colour} between 0 and 6`),
  ],
)

export const piece = pgTable(
  "piece",
  {
    id: id(),
    /** The address of the piece on the website: /product/the-zodiac. */
    slug: text().notNull().unique(),
    categoryId: uuid()
      .notNull()
      .references(() => category.id),
    nameEn: text().notNull(),
    nameAr: text().notNull(),
    /** A picture of the website, such as /products/the-zodiac.jpg. */
    photo: text(),
    takesName: boolean().notNull().default(false),
    active: boolean().notNull().default(true),
    /** Goes up with every change, so two people who edit at once never undo each other. */
    version: integer().notNull().default(1),
    createdAt: moment().notNull().defaultNow(),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [
    check("piece_slug", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("piece_names", sql`${table.nameEn} <> '' and ${table.nameAr} <> ''`),
    check("piece_photo", sql`${table.photo} ~ '^/products/[a-z0-9-]+\\.(jpg|png|webp)$'`),
    index("piece_by_category").on(table.categoryId),
  ],
)

export const pieceSize = pgTable(
  "piece_size",
  {
    id: id(),
    pieceId: uuid()
      .notNull()
      .references(() => piece.id),
    widthCm: integer().notNull(),
    heightCm: integer().notNull(),
    /** In piastres. Empty until the owners decide the price. */
    priceEgp: integer(),
    /** In cents. Empty until the owners decide the price. */
    priceUsd: integer(),
    /** Finished pieces that nobody has ordered. Empty when this size is made for each order. */
    available: integer(),
    active: boolean().notNull().default(true),
  },
  (table) => [
    unique("piece_size_once").on(table.pieceId, table.widthCm, table.heightCm),
    check("piece_size_cm", sql`${table.widthCm} between 1 and 500 and ${table.heightCm} between 1 and 500`),
    check("piece_size_price_egp", sql`${table.priceEgp} > 0`),
    check("piece_size_price_usd", sql`${table.priceUsd} > 0`),
    check("piece_size_available", sql`${table.available} >= 0`),
  ],
)
