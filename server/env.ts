import "server-only"

import { z } from "zod"

import { once } from "@/lib/once"

const settings = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    BETTER_AUTH_SECRET: z.string().min(32),
    VERCEL: z.string().optional(),
  })
  // Online, every sign-in is encrypted and needs the second step.
  .refine(({ BETTER_AUTH_URL, VERCEL }) => !VERCEL || BETTER_AUTH_URL.startsWith("https://"), {
    path: ["BETTER_AUTH_URL"],
  })

/** The shop works without a database. Then it has no dashboard, and the addresses of the dashboard do not exist. */
export const hasDashboard = (): boolean => Boolean(process.env.DATABASE_URL)

/** The settings of the server. Names what is missing, and never shows a value. */
export const env = once(() => {
  const { data, error } = settings.safeParse(process.env)
  if (!data) {
    const names = error.issues.map(({ path }) => path.join("."))
    throw new Error(`These settings are missing or wrong: ${[...new Set(names)].join(", ")}`)
  }
  return data
})

/** On the computer of the developer, people can skip the second step of the sign-in. Online they cannot. */
export const needsTwoSteps = (): boolean => env().BETTER_AUTH_URL.startsWith("https://")
