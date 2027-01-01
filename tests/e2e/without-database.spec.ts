import { expect, test } from "./fixtures"

test.skip(
  Boolean(process.env.DATABASE_URL),
  "This shop has a database, and the tests in dashboard/ look at it",
)

test("a shop without a database has no dashboard", async ({ request }) => {
  for (const path of ["/dashboard", "/ar/dashboard", "/dashboard/orders", "/dashboard/sign-in"]) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
  const signIn = await request.post("/api/auth/sign-in/email", {
    data: { email: "mona@example.com", password: "falcon over the quiet river" },
  })
  expect(signIn.status()).toBe(404)
})
