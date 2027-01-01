import "server-only"

import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { betterAuth } from "better-auth"
import { twoFactor } from "better-auth/plugins"
import { eq } from "drizzle-orm"

import { roles } from "@/core/permissions"
import { once } from "@/lib/once"

import { database } from "../db/client"
import * as tables from "../db/schema"
import { env } from "../env"
import { logFailure } from "../log"

export const MIN_PASSWORD = 12
export const MAX_PASSWORD = 128

const DAY = 60 * 60 * 24

/** These two addresses make a session only after the code of the phone, or a backup code, was right. */
const secondStep = ["/two-factor/verify-totp", "/two-factor/verify-backup-code"]

/** The name of the cookies, so the real shop and the shop with invented orders never sign each other out. */
const cookieName = () => new URL(env().DATABASE_URL).pathname.slice(1).replaceAll("_", "-")

/** Who somebody is. What the person may do is decided in the gate. */
export const auth = once(() =>
  betterAuth({
    appName: "Rysha",
    baseURL: env().BETTER_AUTH_URL,
    secret: env().BETTER_AUTH_SECRET,
    telemetry: { enabled: false },
    database: drizzleAdapter(database(), {
      provider: "pg",
      transaction: true,
      schema: {
        user: tables.person,
        session: tables.session,
        account: tables.account,
        verification: tables.verification,
        twoFactor: tables.twoFactor,
        rateLimit: tables.rateLimit,
      },
    }),
    // Nobody can make an account. People get a link from an owner.
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD,
      maxPasswordLength: MAX_PASSWORD,
    },
    user: {
      additionalFields: {
        role: { type: [...roles], required: true, input: false },
        active: { type: "boolean", required: true, defaultValue: true, input: false },
      },
    },
    // The session is read from the database every time, so a changed role counts at once.
    session: {
      expiresIn: 7 * DAY,
      disableSessionRefresh: true,
      additionalFields: { secondFactorAt: { type: "date", required: false, input: false } },
    },
    rateLimit: { enabled: true, storage: "database" },
    advanced: {
      cookiePrefix: cookieName(),
      // Other websites cannot use our addresses. The library would leave this out in tests, so it is written here.
      disableOriginCheck: false,
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => {
            const [found] = await database()
              .select({ active: tables.person.active })
              .from(tables.person)
              .where(eq(tables.person.id, session.userId))
            if (!found?.active) return false
            const isSecondStep = secondStep.includes(context?.path ?? "")
            return { data: { ...session, secondFactorAt: isSecondStep ? new Date() : null } }
          },
        },
      },
    },
    logger: { level: "error", log: () => undefined },
    onAPIError: {
      onError: (error) => {
        // Wrong passwords and codes are no problem of the server.
        const isExpected = error instanceof Error && error.name === "APIError"
        if (!isExpected) logFailure("sign-in", error)
      },
    },
    // A device is never trusted for longer: every sign-in asks for the code.
    plugins: [twoFactor({ trustDeviceMaxAge: 0, backupCodeOptions: { storeBackupCodes: "encrypted" } })],
  }),
)
