import { test as base, expect, type Page } from "@playwright/test"

export const cartDrawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" })

/** What a form says about a problem. Next.js has an alert of its own on every page, which reads the title aloud. */
export const problemOn = (page: Page) =>
  page.getByRole("alert").and(page.locator(":not(#__next-route-announcer__)")).filter({ hasText: /\S/ })

/** Every test also fails when the browser reports an error, such as a crash or a blocked file. */
export const test = base.extend<{ expectedErrors: RegExp | undefined; noBrowserErrors: void }>({
  /** Chrome also reports the answers that a test asks for, such as 404. */
  expectedErrors: [undefined, { option: true }],
  noBrowserErrors: [
    async ({ page, expectedErrors }, use) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(`${message.text()} ${message.location().url}`)
      })
      await use()
      expect(errors.filter((error) => !expectedErrors?.test(error))).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
