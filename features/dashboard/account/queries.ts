import { currentVisitor } from "@/server/auth/visitor"
import { hasDashboard, needsTwoSteps } from "@/server/env"
import { read } from "@/server/gate"
import { isExample } from "@/server/reports"

/** What the frame around every page shows. */
export const getFrame = read("account.own", async (reader) => ({
  person: reader.person,
  isExample: await isExample(reader),
}))

export const getMe = read("account.own", (reader) =>
  Promise.resolve({ ...reader.person, mustHaveTwoSteps: needsTwoSteps() }),
)

/** For the pages before the sign-in. A shop without a database has no dashboard. */
export async function getEntrance() {
  if (!hasDashboard()) return { exists: false, state: "stranger" } as const
  const { state } = await currentVisitor()
  return { exists: true, state }
}
