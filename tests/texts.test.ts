import { readdirSync } from "node:fs"
import { isValidElement } from "react"
import { describe, expect, it, vi } from "vitest"

import type { Translated } from "@/core/locale"

// Some texts have a component in them. It asks Next.js for the language, and here is no page.
vi.mock("next/root-params", () => ({ locale: vi.fn() }))

const files = ["app", "components", "features", "lib"].flatMap((folder) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => /(?:^|[\\/-])(?:text|site)\.tsx?$/.test(file))
    .map((file) => `${folder}/${file.replaceAll("\\", "/")}`),
)

const isTranslated = (value: unknown): value is Translated<unknown> =>
  typeof value === "object" && value !== null && Object.keys(value).join() === "en,ar"

const texts: [string, Translated<unknown>][] = []
for (const file of files) {
  for (const [name, value] of Object.entries(await import(/* @vite-ignore */ `../${file}`))) {
    if (isTranslated(value)) texts.push([`${name} in ${file}`, value])
  }
}

/** The places of all texts, such as steps.2.title, with the text that stands there. */
function placesOf(value: unknown, place = ""): [string, unknown][] {
  if (typeof value !== "object" || value === null || isValidElement(value)) return [[place, value]]
  return Object.entries(value).flatMap(([key, inner]) => placesOf(inner, `${place}.${key}`))
}

it("finds the texts of the site", () => {
  expect(texts.length).toBeGreaterThan(15)
})

describe.each(texts)("%s", (_, { en, ar }) => {
  it("has the same texts in both languages, also in lists", () => {
    expect(placesOf(ar).map(([place]) => place)).toEqual(placesOf(en).map(([place]) => place))
  })

  it("is written in the letters of its language", () => {
    // A text with a gap in it is a function. Its source holds the words.
    const written = (value: unknown) =>
      placesOf(value).filter(([, text]) => typeof text === "string" || typeof text === "function")
    expect(written(ar).filter(([, text]) => !/[\u0600-\u06ff]/.test(String(text)))).toEqual([])
    expect(written(en).filter(([, text]) => !/^[^\u0600-\u06ff]+$/.test(String(text)))).toEqual([])
  })
})
