import { z } from "zod"

import { isDay } from "@/core/period"

/** Parts that several doors of the dashboard check in the same way. */

export const id = z.uuid()

/** The browser makes it once for each form, so a second tap never saves twice. */
export const requestKey = z.uuid()

export const day = z.string().refine(isDay)

/** Piastres or cents. The largest amount is ten million pounds. */
export const amount = z.int().min(1).max(1_000_000_000)

export const currency = z.enum(["EGP", "USD"])
