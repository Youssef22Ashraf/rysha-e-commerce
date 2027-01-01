"use server"

import { z } from "zod"

import { lineOfText } from "@/core/plain-text"
import * as shared from "@/features/dashboard/inputs"
import { change } from "@/server/gate"
import * as pieces from "@/server/pieces"

const centimetres = z.int().min(1).max(500)
const names = { nameEn: lineOfText(80), nameAr: lineOfText(80) }

export const savePiece = change({
  name: "piece.save",
  needs: "pieces.change",
  input: z.strictObject({
    id: shared.id.nullable(),
    version: z.int().min(0),
    categoryId: shared.id,
    ...names,
    takesName: z.boolean(),
    active: z.boolean(),
    sizes: z
      .array(
        z.strictObject({
          id: shared.id.nullable(),
          widthCm: centimetres,
          heightCm: centimetres,
          priceEgp: shared.amount.nullable(),
          priceUsd: shared.amount.nullable(),
          active: z.boolean(),
        }),
      )
      .min(1)
      .max(20),
  }),
  run: pieces.savePiece,
})

export const saveCategory = change({
  name: "category.save",
  needs: "pieces.change",
  input: z.strictObject({ id: shared.id.nullable(), ...names, active: z.boolean() }),
  run: pieces.saveCategory,
})

const shelf = z.int().min(0).max(100_000).nullable()

export const setStock = change({
  name: "stock.count",
  needs: "stock.change",
  input: z.strictObject({ sizeId: shared.id, from: shelf, to: shelf }),
  run: pieces.setStock,
})
