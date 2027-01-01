export const roles = ["owner", "staff", "artist"] as const
export type Role = (typeof roles)[number]

/** Who may do what. Every row says it for every role, so a new role does not compile until somebody decides. */
const table = {
  "reports.see": { owner: true, staff: false, artist: false },
  "money.see": { owner: true, staff: false, artist: false },
  "money.spend": { owner: true, staff: false, artist: false },
  "orders.see": { owner: true, staff: true, artist: false },
  "orders.change": { owner: true, staff: true, artist: false },
  "payments.add": { owner: true, staff: true, artist: false },
  "payments.undo": { owner: true, staff: false, artist: false },
  "work.see": { owner: true, staff: true, artist: true },
  "pieces.see": { owner: true, staff: true, artist: false },
  "pieces.change": { owner: true, staff: false, artist: false },
  "stock.change": { owner: true, staff: true, artist: false },
  "people.manage": { owner: true, staff: false, artist: false },
  "history.see": { owner: true, staff: false, artist: false },
  "account.own": { owner: true, staff: true, artist: true },
} as const satisfies Record<string, Record<Role, boolean>>

export type Permission = keyof typeof table

export const permissions = Object.keys(table) as readonly Permission[]

export const can = (role: Role, permission: Permission): boolean => table[permission][role]

/** A link for a new password starts with it, and an invitation does not. */
export const RESET_LINK = "reset."

/** These changes can lock people out, so they need a sign-in from the last minutes. */
export const needsFreshSignIn = (permission: Permission): boolean => permission === "people.manage"
