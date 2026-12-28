import { test as base, expect, type Page } from "@playwright/test"

export const cartDrawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" })

/** Every test also fails when the browser reports an error, such as a crash or a blocked file. */
export const test = base.extend<{ noBrowserErrors: void }>({
  noBrowserErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(`${message.text()} ${message.location().url}`)
      })
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
