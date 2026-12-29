import { expect, test } from "./fixtures"

/** What the stage shows during each step. The other parts must be hidden. */
const scenes = [
  ["A plant that stands in water", "neighbours"],
  ["Only the inside is used", "skinLeft"],
  ["Long, thin strips", "sheet"],
  ["A few days in water", "basin"],
  ["Pressed until it is dry", "press"],
  ["Then come the colours", "colour"],
] as const

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`motion: ${reducedMotion}`, () => {
    test.use({ contextOptions: { reducedMotion } })

    test("every step of the story shows its own scene", async ({ page }) => {
      await page.goto("/how-papyrus-is-made")
      const expectScene = async (title: string, part: string) => {
        const step = page.getByRole("listitem").filter({ hasText: title })
        await step.evaluate((element) => element.scrollIntoView({ block: "end" }))
        await expect(page.locator(`[data-part="${part}"]`).first()).toBeVisible()
        for (const [, other] of scenes) {
          // The sheet stays on the stage until the end.
          if (other === part || other === "sheet") continue
          await expect(page.locator(`[data-part="${other}"]`).first()).toBeHidden()
        }
      }

      for (const [title, part] of scenes) await expectScene(title, part)
      // At the end, every colour is on the sheet and no stencil covers it.
      await expect(page.locator('[data-part="colour"]:visible')).toHaveCount(3)
      await expect(page.locator('[data-part="stencil"]:visible')).toHaveCount(0)
      // The story also runs backwards.
      await expectScene(...scenes[0])
    })
  })
}

test("light shows which sheet is real", async ({ page }) => {
  await page.goto("/how-papyrus-is-made")
  const sheets = page.getByRole("figure")
  await expect(sheets).toHaveText(["One sheet", "Another sheet"])

  await page.getByRole("button", { name: "Hold them to the light" }).click()
  await expect(sheets).toHaveText(["Banana leafThe lines run one way.", "PapyrusTwo layers of strips cross."])
})
