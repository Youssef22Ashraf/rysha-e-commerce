import type { APIRequestContext } from "@playwright/test"

import { expect, test } from "./fixtures"

const read = async (request: APIRequestContext, path: string) => {
  const response = await request.get(path)
  expect(response.status(), path).toBe(200)
  return response.text()
}

const sitePaths = async (request: APIRequestContext) =>
  [...(await read(request, "/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url ?? "").pathname,
  )

const tag = (html: string, pattern: RegExp) => html.match(pattern)?.[1] ?? ""

const languages = (html: string) =>
  Object.fromEntries(
    [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map(
      ([, language, url]) => [language, new URL(url ?? "").pathname],
    ),
  )

const productGroups = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json ?? ""))
    .filter((data) => data["@type"] === "ProductGroup")

test("every page has its own title, description, address and share image", async ({ request }) => {
  const paths = await sitePaths(request)
  expect(paths.length).toBeGreaterThan(10)

  const titles = new Set<string>()
  const descriptions = new Set<string>()
  const images = new Set<string>()
  for (const path of paths) {
    const html = await read(request, path)
    titles.add(tag(html, /<title>([^<]+)</))
    descriptions.add(tag(html, /<meta name="description" content="([^"]+)"/))
    const image = new URL(tag(html, /<meta property="og:image" content="([^"]+)"/).replaceAll("&amp;", "&"))
    images.add(image.pathname + image.search)
    expect(new URL(tag(html, /<link rel="canonical" href="([^"]+)"/)).pathname).toBe(path)
  }
  expect(titles.size).toBe(paths.length)
  expect(descriptions.size).toBe(paths.length)

  for (const image of images) {
    const response = await request.get(image)
    expect(response.headers()["content-type"], image).toMatch(/^image\//)
    expect((await response.body()).length, image).toBeLessThan(300_000)
  }
})

test("every page says where its other language is", async ({ request }) => {
  for (const path of await sitePaths(request)) {
    const page = path.replace(/^\/ar(?=\/|$)/, "") || "/"
    const arabic = `/ar${page}`.replace(/\/$/, "")
    expect(languages(await read(request, path)), path).toEqual({ en: page, ar: arabic, "x-default": page })
  }
})

test("filters and searches do not create extra pages for search engines", async ({ request }) => {
  const shop = await read(request, "/shop?q=quran&collection=islamic&sort=price-low")
  expect(tag(shop, /<link rel="canonical" href="([^"]+)"/)).toMatch(/\/shop$/)
  expect(shop).toContain('<meta name="robots" content="noindex"/>')
})

test("the prices for search engines are the prices on the page", async ({ page, request }) => {
  const products = (await sitePaths(request)).filter((path) => path.startsWith("/product/"))
  const inArabic = (await sitePaths(request)).filter((path) => path.startsWith("/ar/product/"))
  expect(products).toHaveLength(14)
  expect(inArabic).toHaveLength(14)

  for (const path of [...products, ...inArabic]) {
    const [group, ...others] = productGroups(await read(request, path))
    expect(others).toEqual([])

    await page.goto(path)
    for (const { size, offers } of group.hasVariant) {
      await expect(page.getByRole("radio", { name: size })).toHaveAccessibleName(
        inArabic.includes(path) ? `${size} ${offers.price} دولار` : `${size} $${offers.price}`,
      )
      expect(offers.priceCurrency).toBe("USD")
    }
  }
})

test("the address of a size opens that size", async ({ page, request }) => {
  const [group] = productGroups(await read(request, "/product/eye-of-horus"))
  const { size, offers } = group.hasVariant.at(-1)
  const { pathname, search } = new URL(offers.url)
  await page.goto(pathname + search)
  await expect(page.getByRole("radio", { name: size })).toBeChecked()
})

test("search engines are asked to stay away until the shop has its public address", async ({ request }) => {
  test.skip(Boolean(process.env.SITE_URL), "This build is public")
  for (const path of await sitePaths(request)) {
    expect(await read(request, path), path).toContain('<meta name="robots" content="noindex, nofollow"/>')
  }
})
