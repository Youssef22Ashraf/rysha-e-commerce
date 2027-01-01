import { z } from "zod"

import { can } from "@/core/permissions"
import { read } from "@/server/gate"
import * as pieces from "@/server/pieces"

export const getPieces = read("pieces.see", async (reader) => ({
  pieces: await pieces.listPieces(reader),
  categories: await pieces.listCategories(reader),
  canChange: can(reader.person.role, "pieces.change"),
}))

export type PieceRow = Awaited<ReturnType<typeof getPieces>>["pieces"][number]
export type Category = Awaited<ReturnType<typeof getPieces>>["categories"][number]

/** A piece to change, or only the categories for a new piece. */
export const getPieceForm = read("pieces.change", async (reader, id: string) => ({
  piece: z.uuid().safeParse(id).success ? await pieces.findPiece(reader, id) : undefined,
  categories: await pieces.listCategories(reader),
}))
