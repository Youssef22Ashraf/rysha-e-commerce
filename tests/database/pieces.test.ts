import { randomUUID } from "node:crypto"
import { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { placeOrder } from "@/features/dashboard/orders/actions"
import { saveCategory, savePiece, setStock } from "@/features/dashboard/pieces/actions"
import { getPieceForm, getPieces } from "@/features/dashboard/pieces/queries"
import { getWork } from "@/features/dashboard/work/queries"

import { addPiece, connect, enterAs, newOrder } from "./helpers"

vi.mock("@/server/auth/visitor", async () => {
  const { signedIn: now } = await import("./helpers")
  return { currentVisitor: () => Promise.resolve(now.visitor) }
})

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

const size = {
  id: null as string | null,
  widthCm: 30,
  heightCm: 40,
  priceEgp: 900_00,
  priceUsd: null,
  active: true,
}

describe("pieces", () => {
  it("are saved with all sizes, and a second person with an old page is refused", async () => {
    await enterAs(client, "owner")
    await saveCategory({ id: null, nameEn: "Islamic art", nameAr: "فن إسلامي", active: true })
    const [category] = (await getPieces()).categories
    const piece = {
      id: null as string | null,
      version: 0,
      categoryId: category?.id ?? "",
      nameEn: "Ayat al-Kursi",
      nameAr: "آية الكرسي",
      takesName: false,
      active: true,
      sizes: [size, { ...size, widthCm: 20, heightCm: 30, priceEgp: null }],
    }
    const made = await savePiece(piece)
    if (!made.ok) throw new Error(made.problem)
    const found = (await getPieceForm(made.answer.id)).piece
    expect(found).toMatchObject({
      slug: "ayat-al-kursi",
      sizes: [
        { widthCm: 20, priceEgp: null },
        { widthCm: 30, priceEgp: 900_00 },
      ],
    })
    const change = {
      ...piece,
      id: made.answer.id,
      version: found?.version ?? -1,
      sizes: [{ ...size, id: found?.sizes[1]?.id ?? null, priceEgp: 950_00 }],
    }
    expect(await savePiece(change)).toMatchObject({ ok: true })
    expect(await savePiece({ ...change, nameEn: "Old page" })).toMatchObject({ problem: "changed-meanwhile" })
    expect(await savePiece({ ...change, version: change.version + 1, sizes: [size, size] })).toMatchObject({
      problem: "size-taken",
    })
    const { rows } = await client.query(
      "SELECT before, after FROM audit_log WHERE action = 'size.change' ORDER BY id",
    )
    expect(rows).toMatchObject([{ before: { priceEgp: 900_00 }, after: { priceEgp: 950_00 } }])

    // Only a real change of the piece itself is written into the history.
    const changes = async () =>
      (await client.query("SELECT before, after FROM audit_log WHERE action = 'piece.change'")).rows
    expect(await changes()).toEqual([])
    const renamed = { ...change, version: change.version + 1, nameEn: "Throne Verse" }
    expect(await savePiece(renamed)).toMatchObject({ ok: true })
    expect(await changes()).toMatchObject([
      { before: { nameEn: "Ayat al-Kursi" }, after: { nameEn: "Throne Verse", category: "Islamic art" } },
    ])
    expect((await getPieceForm("not-an-id")).piece).toBeUndefined()
  })

  it("keep their categories apart, each with its own colour", async () => {
    await enterAs(client, "owner")
    const add = (nameEn: string, nameAr: string) => saveCategory({ id: null, nameEn, nameAr, active: true })
    await add("One", "واحد")
    await add("Two", "اثنان")
    expect(await add("One", "غير")).toMatchObject({ problem: "name-taken" })
    expect((await getPieces()).categories.map(({ colour }) => colour)).toEqual([1, 2])
  })
})

it("counts the shelf, and notices a sale that happened in between", async () => {
  await enterAs(client, "staff")
  const { sizeId } = await addPiece(client, { available: 5 })
  await placeOrder(newOrder(sizeId))
  expect(await setStock({ sizeId, from: 5, to: 9 })).toMatchObject({ problem: "changed-meanwhile" })
  expect(await setStock({ sizeId, from: 4, to: 9 })).toMatchObject({ ok: true })
  expect(await setStock({ sizeId, from: 9, to: null })).toMatchObject({ ok: true })
  expect(await setStock({ sizeId, from: null, to: 2 })).toMatchObject({ ok: true })
  expect(await setStock({ sizeId, from: 2, to: -1 })).toMatchObject({ problem: "invalid" })
})

it("shows the workshop what to make, without customers and prices", async () => {
  await enterAs(client, "owner")
  const { sizeId } = await addPiece(client)
  const contact = { name: "Secret Sara", phone: "01001234567", address: "Secret street", note: "Secret note" }
  await placeOrder(newOrder(sizeId, { contact, step: "preparing" }))
  await placeOrder(newOrder(sizeId, { contact, step: "confirmed", dueOn: "2026-12-30" }))
  await placeOrder(newOrder(sizeId, { contact, step: "ready" }))
  await enterAs(client, "artist")
  const { lines, canOpenOrders } = await getWork()
  expect([lines.map(({ step }) => step), canOpenOrders]).toEqual([["confirmed", "preparing"], false])
  const seen = JSON.stringify(lines)
  for (const secret of ["Secret", "1001234567", "50000", "56000"]) expect(seen).not.toContain(secret)
  expect(await placeOrder(newOrder(sizeId))).toMatchObject({ problem: "forbidden" })
  await expect(getPieceForm(randomUUID())).rejects.toThrow("404")
})

describe("the shop itself, when somebody breaks into it", () => {
  let shop: Client
  beforeAll(async () => {
    shop = new Client(process.env.DATABASE_URL)
    await shop.connect()
  })
  afterAll(() => shop.end())

  it.each([
    "DELETE FROM audit_log",
    "UPDATE audit_log SET subject = 'x'",
    "TRUNCATE audit_log",
    "DELETE FROM orders",
    "UPDATE orders SET total = 1",
    "UPDATE orders SET subtotal = 1",
    "UPDATE order_line SET unit_price = 1",
    "DELETE FROM payment",
    "UPDATE payment SET amount = 1",
    "DELETE FROM expense",
    "UPDATE expense SET amount = 1",
    "DELETE FROM person",
    "UPDATE shop_state SET is_example = true",
    "DROP TABLE orders",
    "CREATE TABLE mine (id int)",
  ])("cannot run: %s", async (command) => {
    await expect(shop.query(command)).rejects.toThrow(
      /permission denied|must be owner|only be updated to DEFAULT/,
    )
  })

  it("cannot change the shelf or an order outside the strict transaction", async () => {
    const { sizeId } = await addPiece(client, { available: 1 })
    await expect(shop.query("UPDATE piece_size SET available = 2 WHERE id = $1", [sizeId])).rejects.toThrow(
      "changes only through the gate",
    )
  })
})
