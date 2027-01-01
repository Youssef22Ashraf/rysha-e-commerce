import "server-only"

import { hasDashboard } from "../env"
import { auth } from "./auth"

/** Better Auth has about 40 addresses. Only these are open, and everything else goes through the gate. */
export const openAddresses = [
  "/sign-in/email",
  "/sign-out",
  "/two-factor/enable",
  "/two-factor/verify-totp",
  "/two-factor/verify-backup-code",
] as const

const notFound = () => new Response("Not found", { status: 404 })

export async function handleSignIn(request: Request): Promise<Response> {
  if (!hasDashboard()) return notFound()
  const path = new URL(request.url).pathname.replace(/^\/api\/auth/, "")
  return openAddresses.some((open) => open === path) ? await auth().handler(request) : notFound()
}
