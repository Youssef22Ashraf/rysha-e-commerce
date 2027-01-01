import { currentVisitor } from "@/server/auth/visitor"
import { hasDashboard } from "@/server/env"
import { read } from "@/server/gate"
import { isExample } from "@/server/reports"

/** What the frame around every page shows. */
export const getFrame = read("account.own", async (reader) => ({
  person: reader.person,
  isExample: await isExample(reader),
}))

export const getMe = read("account.own", ({ person }) => Promise.resolve(person))

/** For the pages before the sign-in. A shop without a database has no dashboard. */
export async function getEntrance() {
  const visitor = await currentVisitor()
  return {
    exists: hasDashboard(),
    state: visitor.state,
    hasTwoSteps: visitor.state !== "stranger" && visitor.person.hasTwoSteps,
  }
}
