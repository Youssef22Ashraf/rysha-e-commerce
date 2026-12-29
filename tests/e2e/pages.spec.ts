import AxeBuilder from "@axe-core/playwright"

import { expect, test } from "./fixtures"

const pages = [
  "/",
  "/shop",
  "/shop?collection=islamic&size=70x100",
  "/collections/pharaonic",
  "/collections/islamic",
  "/product/pharaonic-cartouche-lotus",
  "/product/ankh-key-of-life",
  "/product/pharaonic-cartouche-lotus?name=Abdelrahman",
  "/name-in-hieroglyphs?name=Elizabeth",
  "/how-papyrus-is-made",
  "/custom",
  "/about",
  "/contact",
  "/faq",
  "/cart",
  "/checkout",
]

for (const path of pages) {
  test(`${path} opens, is accessible and fits a small phone`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([])

    await page.setViewportSize({ width: 320, height: 640 })
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(sideways).toBe(0)
  })
}

test("every link leads to a page, and the sitemap lists every page", async ({ request }) => {
  const found = new Set(["/"])
  for (const path of found) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    for (const [, href] of (await response.text()).matchAll(/<a [^>]*href="(\/[^"#]*)/g)) {
      if (href) found.add(href)
    }
  }

  const pages = new Set([...found].map((path) => path.replace(/\?.*/, "")))
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const listed = [...sitemap.matchAll(/<loc>([^<]+)</g)].map(([, url]) => new URL(url ?? "").pathname)
  expect(new Set([...listed, "/cart", "/checkout"])).toEqual(new Set([...pages, "/checkout"]))
})

test.describe("addresses that do not exist", () => {
  for (const path of ["/nope", "/product/nope", "/collections/nope"]) {
    test(`${path} says so with a 404`, async ({ request }) => {
      const response = await request.get(path)
      expect(response.status()).toBe(404)
      expect(await response.text()).toContain("We could not find this page")
    })
  }
})
