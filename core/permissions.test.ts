import { expect, it } from "vitest"

import { can, needsFreshSignIn, permissions, roles } from "./permissions"

/** Written by hand, so a change of the table has to be made twice, and a mistake shows up. */
const allowed = {
  owner: [
    "account.own",
    "history.see",
    "money.see",
    "money.spend",
    "orders.change",
    "orders.see",
    "payments.add",
    "payments.undo",
    "people.manage",
    "pieces.change",
    "pieces.see",
    "reports.see",
    "stock.change",
    "work.see",
  ],
  staff: [
    "account.own",
    "orders.change",
    "orders.see",
    "payments.add",
    "pieces.see",
    "stock.change",
    "work.see",
  ],
  artist: ["account.own", "work.see"],
}

it.each(roles)("gives %s exactly these rights", (role) => {
  expect(permissions.filter((permission) => can(role, permission)).toSorted()).toEqual(allowed[role])
})

it("asks for a new sign-in before people are changed", () => {
  expect(permissions.filter(needsFreshSignIn)).toEqual(["people.manage"])
})
