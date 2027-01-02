import { expect, test } from "./fixtures"
import { expectGoodPage } from "./page-checks"

const pages = [
  "/",
  "/shop",
  "/shop?collection=islamic&size=70x100",
  "/collections/pharaonic",
  "/collections/islamic",
  "/product/pharaonic-cartouche-lotus",
  "/product/ankh-key-of-life",
  "/product/arch-of-the-99-names",
  "/product/scarab-and-two-names",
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
  "/shop?q=necklace",
  "/product/pharaonic-cartouche-lotus?name=Abdelrahman",
  "/name-in-hieroglyphs?name=Elizabeth",
  ...pages.map((path) => `/ar${path}`.replace(/\/$/, "")),
  "/ar/shop?q=لوتس+ذهبي",
  "/ar/shop?q=قلادة",
  "/ar/product/pharaonic-cartouche-lotus?name=عبدالرحمن",
  "/ar/name-in-hieroglyphs?name=إليزابيث",
]

for (const path of pagesInBothLanguages) {
  test(`${path} opens, is accessible and fits a small phone`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expectGoodPage(page)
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
