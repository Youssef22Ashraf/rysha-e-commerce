import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

const pages = [
  "/",
  "/shop",
  "/shop?collection=islamic&size=70x100",
  "/collections/pharaonic",
  "/collections/islamic",
  "/product/pharaonic-cartouche-lotus",
  "/product/ankh-key-of-life",
  "/how-papyrus-is-made",
  "/custom",
  "/about",
  "/contact",
  "/faq",
  "/cart",
  "/checkout",
]

const pagesInBothLanguages = [
  ...pages,
  "/shop?q=golden+lotus",
  "/shop?q=scarab",
  "/product/pharaonic-cartouche-lotus?name=Abdelrahman",
  "/name-in-hieroglyphs?name=Elizabeth",
  ...pages.map((path) => `/ar${path}`.replace(/\/$/, "")),
  "/ar/shop?q=لوتس+ذهبي",
  "/ar/shop?q=هرم",
  "/ar/product/pharaonic-cartouche-lotus?name=عبدالرحمن",
  "/ar/name-in-hieroglyphs?name=إليزابيث",
]

/**
 * Words in the letters of the other language, without a `lang` that says so. Screen readers would read them with the
 * wrong voice, and most of the time it is a text that nobody translated. Names in `bdi` keep their own letters.
 */
const wordsInAnotherLanguage = (page: Page) =>
  page.evaluate(() => {
    const letters: Record<string, RegExp> = { en: /[\u0600-\u06ff]/, ar: /[a-z]/i }
    const isForeign = (element: Element | null, text: string | null) =>
      letters[element?.closest<HTMLElement>("[lang]")?.lang ?? ""]?.test(text ?? "") ?? true

    const found = [
      document.title,
      document.querySelector("meta[name=description]")?.getAttribute("content"),
    ].filter((text) => isForeign(document.documentElement, text ?? ""))
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const { parentElement, textContent } = texts.currentNode
      if (!parentElement?.closest("script, style, bdi") && isForeign(parentElement, textContent)) {
        found.push(textContent)
      }
    }
    for (const name of ["alt", "aria-label", "title", "placeholder"]) {
      for (const element of document.body.querySelectorAll(`[${name}]`)) {
        if (isForeign(element, element.getAttribute(name))) found.push(element.getAttribute(name))
      }
    }
    return found
  })

async function problems(axe: AxeBuilder) {
  const { violations } = await axe.analyze()
  return violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])
}

/** Buttons fade from one colour to the next, and half of the way is not a colour of the page. */
const coloursAreStill = (page: Page) =>
  page.waitForFunction(() =>
    document.getAnimations().every((animation) => !(animation instanceof CSSTransition)),
  )

for (const path of pagesInBothLanguages) {
  test(`${path} opens, is accessible and fits a small phone`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
    expect(await wordsInAnotherLanguage(page)).toEqual([])

    const everything = new AxeBuilder({ page }).withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    expect(await problems(everything)).toEqual([])

    await page.emulateMedia({ colorScheme: "dark" })
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
    await coloursAreStill(page)
    expect(await problems(new AxeBuilder({ page }).withRules("color-contrast"))).toEqual([])

    await page.setViewportSize({ width: 320, height: 640 })
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(sideways).toBe(0)
  })
}

test("the name of the shop and the language link stay apart on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const [path, name, language] of [
    ["/", "Rysha", "العربية"],
    ["/ar", "ريشة", "English"],
  ] as const) {
    await page.goto(path)
    const header = page.getByRole("banner")
    const boxes = await Promise.all([
      header.getByRole("link", { name, exact: true }).boundingBox(),
      header.getByRole("link", { name: language }).boundingBox(),
    ])
    const [left, right] = boxes.map((box) => box ?? { x: 0, width: 0 }).toSorted((a, b) => a.x - b.x)
    expect((left?.x ?? 0) + (left?.width ?? 0), path).toBeLessThanOrEqual(right?.x ?? 0)
  }
})

test("every link leads to a page, and the sitemap lists every page", async ({ request }) => {
  const found = new Set(["/"])
  for (const path of found) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    for (const [, href] of (await response.text()).matchAll(/<a [^>]*href="(\/[^"#]*)/g)) {
      if (href) found.add(href.replaceAll("&amp;", "&"))
    }
  }

  const isPhoto = (path: string) => path.endsWith(".jpg")
  const pages = new Set([...found].filter((path) => !isPhoto(path)).map((path) => path.replace(/\?.*/, "")))
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const listed = [...sitemap.matchAll(/<loc>([^<]+)</g)].map(([, url]) => new URL(url ?? "").pathname)
  const onlyForOrders = ["/cart", "/checkout", "/ar/cart", "/ar/checkout"]
  expect(new Set([...listed, ...onlyForOrders])).toEqual(new Set([...pages, ...onlyForOrders]))
})

test.describe("addresses that do not exist", () => {
  for (const path of ["/nope", "/product/nope", "/product/no.pe", "/collections/nope"]) {
    test(`${path} says so with a 404`, async ({ request }) => {
      const response = await request.get(path)
      expect(response.status()).toBe(404)
      expect(await response.text()).toContain("We could not find this page")

      const arabic = await request.get(`/ar${path}`)
      expect(arabic.status()).toBe(404)
      expect(await arabic.text()).toContain("لم نجد هذه الصفحة")
    })
  }
})

test("only photos that visitors see first load at once", async ({ page }) => {
  const photo = page.getByRole("main").getByRole("img", { name: /^Framed papyrus/ })
  await page.goto("/shop")
  await expect(photo).toHaveAttribute("loading", "eager")
  await page.goto("/")
  await expect(photo).toHaveAttribute("loading", "lazy")
})
