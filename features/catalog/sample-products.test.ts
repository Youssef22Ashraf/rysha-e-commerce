import { existsSync, readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { locales } from "@/core/locale"

import { sampleProducts } from "./sample-products"

const pieces = sampleProducts("en")
const fileOf = (src: string) => `public${src}`

/** Reads how large a JPEG is. The size stands behind the mark of its first frame, SOF0 to SOF3. */
function sizeOf(src: string) {
  const file = readFileSync(fileOf(src))
  let place = 2
  while (place < file.length) {
    const mark = file.readUInt16BE(place)
    if (mark >= 0xffc0 && mark <= 0xffc3) {
      return { width: file.readUInt16BE(place + 7), height: file.readUInt16BE(place + 5) }
    }
    place += 2 + file.readUInt16BE(place + 2)
  }
  throw new Error(`${src} is not a JPEG`)
}

describe("the pieces", () => {
  it.each(pieces.map((piece) => [piece.slug, piece] as const))(
    "%s has the photos that it names, in their real size",
    (_, { photo, morePhotos = [] }) => {
      for (const { src, width, height } of [...(photo ? [photo] : []), ...morePhotos]) {
        expect(sizeOf(src), src).toEqual({ width, height })
      }
      for (const { film } of morePhotos) if (film) expect(existsSync(fileOf(film)), film).toBe(true)
    },
  )

  it("name every size once, with the short side first", () => {
    for (const { slug, sizes, morePhotos = [] } of pieces) {
      const ids = sizes.map(({ id }) => id)
      expect(new Set(ids).size, slug).toBe(ids.length)
      for (const { id, widthCm, heightCm } of sizes) {
        expect(id, slug).toBe([widthCm, heightCm].toSorted((a, b) => a - b).join("x"))
      }
      for (const { sizeId } of morePhotos) if (sizeId) expect(ids, slug).toContain(sizeId)
    }
  })

  it("hang the same way as their photo", () => {
    for (const { slug, photo, sizes } of pieces) {
      if (!photo || photo.isRoom) continue
      for (const { widthCm, heightCm } of sizes) {
        expect(widthCm > heightCm, slug).toBe(photo.width > photo.height)
      }
    }
  })

  it("have words of their own in every language", () => {
    for (const locale of locales) {
      const products = sampleProducts(locale)
      for (const field of ["slug", "name", "description"] as const) {
        expect(new Set(products.map((product) => product[field])).size, field).toBe(products.length)
      }
    }
    const english = new Set(pieces.flatMap(({ name, photo }) => [name, photo?.alt]))
    for (const { slug, name, photo } of sampleProducts("ar")) {
      expect(english.has(name), slug).toBe(false)
      if (photo) expect(english.has(photo.alt), slug).toBe(false)
    }
  })

  it("show both arts equally early", () => {
    expect(pieces.slice(0, 4).map(({ collection }) => collection)).toEqual([
      "islamic",
      "pharaonic",
      "islamic",
      "pharaonic",
    ])
  })
})
