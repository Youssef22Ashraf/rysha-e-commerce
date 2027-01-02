import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { expect } from "./fixtures"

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

export async function problems(axe: AxeBuilder) {
  const { violations } = await axe.analyze()
  return violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])
}

/** Buttons fade from one colour to the next, and half of the way is not a colour of the page. */
export const coloursAreStill = (page: Page) =>
  page.waitForFunction(() =>
    document.getAnimations().every((animation) => !(animation instanceof CSSTransition)),
  )

/** One heading, one language, no barriers in both themes, and nothing that sticks out on a small phone. */
export async function expectGoodPage(page: Page) {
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
}
