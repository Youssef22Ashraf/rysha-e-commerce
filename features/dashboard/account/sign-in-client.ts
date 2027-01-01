import type { Locale } from "@/core/locale"
import { addressIn, type DashboardPage } from "@/lib/pages"

type Address =
  | "/sign-in/email"
  | "/sign-out"
  | "/two-factor/enable"
  | "/two-factor/verify-totp"
  | "/two-factor/verify-backup-code"

export type SignInAnswer<Answer> =
  | { readonly ok: true; readonly answer: Answer }
  | { readonly ok: false; readonly problem: "wrong" | "too-often" | "no-connection" }

/** Speaks to the five open addresses of the sign-in. The server keeps the session in a cookie that no script can read. */
export async function askSignIn<Answer>(
  address: Address,
  body: Readonly<Record<string, string>> = {},
): Promise<SignInAnswer<Answer>> {
  try {
    const response = await fetch(`/api/auth${address}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (response.ok) return { ok: true, answer: (await response.json()) as Answer }
    if (response.status === 429) return { ok: false, problem: "too-often" }
    return { ok: false, problem: response.status < 500 ? "wrong" : "no-connection" }
  } catch {
    return { ok: false, problem: "no-connection" }
  }
}

/** Only our own pages, because anybody can write an address. */
export const isDashboardPage = (page: string | undefined): page is DashboardPage =>
  page !== undefined && /^\/dashboard(\/[a-z0-9-]+)*$/.test(page)

/** Signs out, and forgets every page that is still in the memory of the browser. */
export async function leave(locale: Locale, next?: string): Promise<void> {
  await askSignIn("/sign-out")
  const target = isDashboardPage(next) ? (`?next=${encodeURIComponent(next)}` as const) : ""
  window.location.assign(addressIn(locale, `/dashboard/sign-in${target}`))
}
