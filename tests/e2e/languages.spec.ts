import { expect, test } from "./fixtures"

test("the language link keeps the page and the choices", async ({ page }) => {
  await page.goto("/shop?collection=islamic&size=70x100")
  await page.getByRole("link", { name: "العربية" }).click()
  await expect(page).toHaveURL("/ar/shop?collection=islamic&size=70x100")
  await expect(page.locator("html")).toHaveAttribute("lang", "ar")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.getByRole("heading", { level: 1, name: "كل القطع" })).toBeVisible()
  await expect(page.getByRole("status")).toHaveText("قطعتان")

  await page.getByRole("link", { name: "English" }).click()
  await expect(page).toHaveURL("/shop?collection=islamic&size=70x100")
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
})

test("a name goes along to the other language, even when it was typed a moment ago", async ({ page }) => {
  await page.goto("/product/pharaonic-cartouche-lotus?name=Sara")
  await page.getByLabel("Name in the cartouche").fill("Omar")
  await page.getByRole("link", { name: "العربية" }).click()
  await expect(page).toHaveURL("/ar/product/pharaonic-cartouche-lotus?name=Omar")
  await expect(page.getByLabel("الاسم داخل الخرطوش")).toHaveValue("Omar")
})

test("a customer can order in Arabic", async ({ page }) => {
  const piece = "/ar/product/pharaonic-cartouche-lotus"
  await page.goto(piece)
  await page.getByText("30 × 40 سم").click()
  await page.getByText("معتّق").click()
  await page.getByRole("textbox", { name: "الاسم داخل الخرطوش" }).fill("سارة")
  await page.getByRole("button", { name: "أضف إلى السلة" }).click()

  const drawer = page.getByRole("dialog", { name: "سلتك" })
  await expect(drawer).toContainText("30 × 40 سم، بردي معتّق")
  await expect(page).toHaveURL("/ar/cart")
  await page.goBack()
  await expect(drawer).toBeHidden()
  await expect(page).toHaveURL(`${piece}?size=30x40&name=${encodeURIComponent("سارة")}`)

  await page.getByRole("banner").getByRole("link", { name: "السلة، قطعة واحدة" }).click()
  await drawer.getByRole("link", { name: "أكمل الطلب" }).click()
  await expect(page).toHaveURL("/ar/checkout")
  await expect(page.getByRole("textbox", { name: "طلبك" })).toHaveValue(
    /^مرحبًا ريشة[^]+خرطوش فرعوني وزهور اللوتس\n {3}30 × 40 سم، بردي معتّق\n {3}الاسم داخل الخرطوش: سارة\n[^]+84\.99\sدولار$/,
  )
})

test("the cart is the same in both languages", async ({ page }) => {
  await page.goto("/product/ankh-key-of-life")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(page.getByRole("dialog", { name: "Your cart" })).toContainText("Ankh (Key of Life)")

  await page.goto("/ar/cart")
  await expect(page.getByRole("link", { name: "مفتاح الحياة (عنخ)" })).toBeVisible()
  await expect(page.getByRole("region", { name: "ملخص الطلب" })).toContainText(/الإجمالي59\.99\sدولار/)
})

test("a name on an Arabic page is read from the address", async ({ page }) => {
  await page.goto("/ar/name-in-hieroglyphs?name=سارة")
  await expect(page.getByRole("status")).toHaveText("سارة بالهيروغليفية: قماش مطوي، نسر، فم، نسر")
})

test("English pages have one address", async ({ page }) => {
  await page.goto("/en")
  await expect(page).toHaveURL("/")
  await page.goto("/en/product/the-zodiac?size=40x60")
  await expect(page).toHaveURL("/product/the-zodiac?size=40x60")
})
