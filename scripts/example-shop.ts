/*
 * Fills the database shop_example with invented orders, so the dashboard can be looked at before the first real order.
 * Every page then says that the numbers are invented. Each time it starts again with an empty shop, so the orders are
 * never old. The browser tests have a shop of their own, shop_browser. No other database is touched.
 */
import { randomUUID } from "node:crypto"
import { Client } from "pg"

import { paymentMethods, type Channel, type ExpenseKind, type OrderStep } from "@/core/order"
import { addDays, dayOf, daysBetween, type Day } from "@/core/period"
import type { Governorate } from "@/core/places"
import type { Work } from "@/server/gate"

import { copyCatalog } from "./catalog"
import { emptyEverything } from "./empty"

const NAME = process.argv.includes("shop_browser") ? "shop_browser" : "shop_example"

/** The same "random" numbers every time, so the example always looks the same. */
function dice(seed: number) {
  let state = seed
  const next = () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648
    return state / 2_147_483_648
  }
  return {
    next,
    /** A whole number. Both ends belong to it. */
    between: (low: number, high: number) => low + Math.floor(next() * (high - low + 1)),
    /** One of the list. The number beside it says how often it comes. */
    pick: <T>(list: readonly (readonly [T, number])[]): T => {
      let left = next() * list.reduce((sum, [, weight]) => sum + weight, 0)
      for (const [item, weight] of list) if ((left -= weight) < 0) return item
      const last = list.at(-1)
      if (!last) throw new Error("An empty list")
      return last[0]
    },
  }
}

const inDatabase = (address: string, name: string) => address.replace(/\/[^/]+$/, `/${name}`)

function setting(name: "DATABASE_URL" | "DATABASE_OWNER_URL"): string {
  const address = process.env[name]
  if (!address) throw new Error(`${name} is missing. Run \`pnpm db:start\` first.`)
  return address
}

const names: readonly (readonly [string, number])[] = [
  "سارة محمود",
  "أحمد سمير",
  "منى عادل",
  "محمد حسن",
  "Nour Hassan",
  "Omar Khaled",
  "ياسمين علي",
  "كريم فؤاد",
  "هبة إبراهيم",
  "Mariam Adel",
].map((name) => [name, 1] as const)

interface Visitor {
  readonly country: string
  readonly name: string
  /** Only numbers that are reserved for films and examples, so nobody writes to a stranger by mistake. */
  readonly phone: string | null
}

const abroad: readonly (readonly [Visitor, number])[] = [
  [{ country: "DE", name: "Anna Weber", phone: "+493023125042" }, 5],
  [{ country: "US", name: "Emily Carter", phone: "+12025550143" }, 5],
  [{ country: "JP", name: "Yuki Tanaka", phone: null }, 4],
  [{ country: "GB", name: "James Hill", phone: "+442079460958" }, 3],
  [{ country: "FR", name: "Claire Martin", phone: "+33199001234" }, 3],
  [{ country: "SA", name: "فهد العتيبي", phone: null }, 3],
  [{ country: "AE", name: "ليلى المنصوري", phone: null }, 2],
]

const regions: readonly (readonly [Governorate, number])[] = [
  ["C", 9],
  ["GZ", 8],
  ["ALX", 4],
  ["LX", 2],
  ["KB", 2],
  ["DK", 1],
  ["BA", 1],
]

const channels: readonly (readonly [Channel, number])[] = [
  ["instagram", 9],
  ["whatsapp", 5],
  ["workshop", 3],
  ["facebook", 2],
  ["market", 1],
]

const expenses: readonly (readonly [ExpenseKind, number, number, string])[] = [
  ["materials", 2_400, 5_200, "Papyrus sheets and colours"],
  ["frames", 1_500, 3_800, "Frames"],
  ["delivery", 400, 1_100, "Courier"],
  ["advertising", 500, 1_500, "Instagram"],
  ["wages", 3_500, 4_500, "Helper in the workshop"],
]

const pounds = (amount: number) => amount * 100

async function fill(owner: Client, today: Day) {
  // These modules read DATABASE_URL when they are used first, so it has to be the example by then.
  const [{ database }, { runStrict }, { addToHistory, addToOrder }, orders, money, pieces] =
    await Promise.all([
      import("@/server/db/client"),
      import("@/server/db/strict"),
      import("@/server/record"),
      import("@/server/orders"),
      import("@/server/money"),
      import("@/server/pieces"),
    ])
  const { next, between, pick } = dice(1_922)

  const { rows: staff } = await owner.query<{ id: string }>(
    `INSERT INTO person (name, email, role) VALUES ('Example staff', 'staff@example.com', 'staff'),
       ('Example artist', 'artist@example.com', 'artist') RETURNING id`,
  )
  const me = { id: staff[0]?.id ?? "", name: "", email: "", role: "staff", hasTwoSteps: false } as const
  const work = <T>(run: (work: Work) => Promise<T>) =>
    runStrict(database(), (tx) =>
      run({
        tx,
        person: me,
        record: (change) => addToHistory(tx, me.id, change),
        recordOrder: (news) => addToOrder(tx, me.id, news),
        nothingNew: () => undefined,
      }),
    )

  const { rows: sizes } = await owner.query<{
    id: string
    slug: string
    takes_name: boolean
    short_side: number
    price_egp: number
    price_usd: number
  }>(
    `SELECT s.id, p.slug, p.takes_name, least(s.width_cm, s.height_cm) AS short_side, s.price_egp, s.price_usd
     FROM piece_size s JOIN piece p ON p.id = s.piece_id ORDER BY p.created_at, s.width_cm * s.height_cm`,
  )
  const popular: Record<string, number> = {
    "quranic-verse-ayatul-kursi": 7,
    "arch-of-the-99-names": 6,
    "pharaonic-cartouche-lotus": 6,
    "islamic-calligraphy-shahada": 5,
    "surah-al-fatiha": 4,
    "eye-of-horus": 4,
    "the-zodiac": 3,
    "scarab-and-two-names": 3,
    "99-names-of-allah": 3,
    "ankh-key-of-life": 2,
  }
  const pieceWeights = sizes.map(
    (size) =>
      [
        size,
        (popular[size.slug] ?? 1) * (size.short_side >= 70 ? 0.5 : size.short_side === 30 ? 2 : 1),
      ] as const,
  )
  const { rows: madeToOrder } = await owner.query<{ id: string; slug: string }>(
    "SELECT id, slug FROM category WHERE slug IN ('certificates', 'invitations')",
  )

  const first = addDays(today, -425)
  const length = daysBetween(first, today)
  const times: { orderId: string; at: string[] }[] = []
  let count = 0
  for (let index = 0; index <= length; index++) {
    const day = addDays(first, index)
    const month = Number(day.slice(5, 7))
    // The shop grows, and sells more before feasts and while more travellers are in Egypt.
    const season = { 1: 1.1, 2: 1.4, 3: 1.6, 6: 0.7, 7: 0.7, 8: 0.8, 10: 1.1, 11: 1.3, 12: 1.6 }[month] ?? 1
    const chance = (0.35 + (index / length) * 0.75) * season
    const ordersToday = Math.floor(chance) + (next() < chance % 1 ? 1 : 0)
    for (let one = 0; one < ordersToday; one++) {
      const visitor = next() < 0.24 ? pick(abroad) : undefined
      const currency = visitor ? "USD" : "EGP"
      const isBig = !visitor && next() < 0.09
      const custom = pick(madeToOrder.map((category) => [category, 1] as const))
      const isCertificate = custom.slug === "certificates"
      const lines = isBig
        ? [
            {
              kind: "custom" as const,
              categoryId: custom.id,
              title: isCertificate ? "Certificates for a school" : "Wedding invitations",
              quantity: between(2, 6) * 10,
              unitPrice: pounds(isCertificate ? 110 : 75),
            },
          ]
        : Array.from(
            {
              length: pick([
                [1, 7],
                [2, 2],
                [3, 1],
              ]),
            },
            () => {
              const size = pick(pieceWeights)
              return {
                kind: "piece" as const,
                sizeId: size.id,
                papyrus: next() < 0.7 ? ("natural" as const) : ("aged" as const),
                cartoucheName:
                  size.takes_name && next() < 0.7
                    ? pick([
                        ["Sara", 1],
                        ["Omar", 1],
                        ["Anna", 1],
                      ])
                    : null,
                quantity: next() < 0.88 ? 1 : 2,
                unitPrice: visitor ? size.price_usd : size.price_egp,
              }
            },
          )

      const age = daysBetween(day, today)
      const way: OrderStep[] = ["confirmed", "preparing", "ready", "sent", "delivered"]
      const done = age > 18 ? 5 : Math.min(5, Math.max(0, Math.floor(age / 2.6) + between(-1, 1)))
      const lost = next() < 0.055 ? (done === 5 && next() < 0.4 ? "returned" : "cancelled") : undefined
      const steps = way.slice(0, lost === "cancelled" ? Math.min(done, 2) : done)
      const channel = pick(channels)
      const placed = await work((now) =>
        orders.placeOrder(now, {
          requestKey: randomUUID(),
          channel,
          currency,
          country: visitor?.country ?? "EG",
          region: visitor ? null : pick(regions),
          placedOn: day,
          dueOn: isBig || next() < 0.3 ? addDays(day, between(6, 12)) : null,
          step: "new",
          contact: {
            name: visitor?.name ?? pick(names),
            phone: visitor?.phone ?? null,
            address: visitor || channel === "workshop" ? null : "12 Example Street",
            note: null,
          },
          lines,
          deliveryFee: channel === "workshop" || channel === "market" ? 0 : visitor ? 25_00 : pounds(65),
          takesStock: false,
          paid: null,
        }),
      )
      const order = await work(({ tx }) => orders.findOrder({ tx, person: me }, placed.number))
      if (!order) throw new Error("The order is missing")
      count++

      // Every line of the history of this order gets a time that fits.
      const at = [`${day}T${between(8, 19)}:${between(10, 59)}:00Z`]
      const after = (days: number) => {
        const moment = `${addDays(day, Math.min(days, age))}T${between(8, 19)}:${between(10, 59)}:00Z`
        const last = at.at(-1) ?? moment
        at.push(moment > last ? moment : last)
      }
      const pay = async (amount: number, days: number, kind: "in" | "back" = "in") => {
        await work((now) =>
          orders.addPayment(now, {
            requestKey: randomUUID(),
            orderId: order.id,
            kind,
            amount,
            method: visitor
              ? pick([
                  ["card", 3],
                  ["bank", 1],
                ])
              : pick([
                  ["instapay", 5],
                  ["cash", 4],
                  ["wallet", 2],
                  [pick(paymentMethods.map((m) => [m, 1])), 0.1],
                ]),
            paidOn: addDays(day, Math.min(days, age)),
            reference: null,
          }),
        )
        after(days)
      }
      const move = async (from: OrderStep, to: OrderStep, days: number) => {
        await work((now) =>
          orders.moveOrder(now, {
            id: order.id,
            from,
            to,
            reason:
              to === "cancelled" ? "Changed their mind" : to === "returned" ? "Nobody was at home" : null,
            courier: to === "sent" ? "Bosta" : null,
            trackingNumber: to === "sent" ? String(between(1_000_000, 9_999_999)) : null,
          }),
        )
        after(days)
      }

      const isPrepaid = visitor !== undefined || next() < 0.55
      const isForgotten = !visitor && age < 60 && next() < 0.12
      let step: OrderStep = "new"
      let paid = 0
      for (const [place, to] of steps.entries()) {
        await move(step, to, Math.round((place + 1) * 1.9))
        step = to
        if (to === "confirmed") {
          paid = isPrepaid ? order.total : isBig ? Math.round(order.total / 2) : 0
          if (paid > 0) await pay(paid, 2)
        }
        if (to === "delivered" && paid < order.total && !isForgotten) {
          await pay(order.total - paid, 10)
          paid = order.total
        }
      }
      if (lost) {
        await move(step, lost, steps.length * 2 + 2)
        // One of them still waits for the money, which the dashboard has to show.
        if (paid > 0 && age > 9) await pay(paid, steps.length * 2 + 4, "back")
      }
      times.push({ orderId: order.id, at })
    }

    if (Number(day.slice(8)) % 7 === 3) {
      for (const [kind, low, high, note] of expenses) {
        if (kind === "wages" ? Number(day.slice(8)) !== 3 : next() > 0.55) continue
        await work((now) =>
          money.addExpense(now, {
            requestKey: randomUUID(),
            spentOn: day,
            kind,
            amount: pounds(between(low, high)),
            currency: "EGP",
            note,
          }),
        )
      }
    }
  }

  for (const [index, { id, short_side: side }] of sizes.entries()) {
    if (side > 30) continue
    await work((now) =>
      pieces.setStock(now, { sizeId: id, from: null, to: index % 7 === 1 ? 0 : between(1, 9) }),
    )
  }

  await owner.query("BEGIN ISOLATION LEVEL SERIALIZABLE")
  for (const { orderId, at } of times) {
    await owner.query("UPDATE orders SET placed_at = $2, created_at = $2 WHERE id = $1", [orderId, at[0]])
    await owner.query(
      `UPDATE order_event e SET at = t.at
       FROM (SELECT id, row_number() OVER (ORDER BY id) AS place FROM order_event WHERE order_id = $1) AS n
       JOIN unnest($2::timestamptz[]) WITH ORDINALITY AS t (at, place) USING (place)
       WHERE e.id = n.id`,
      [orderId, at],
    )
  }
  await owner.query("UPDATE payment SET created_at = paid_on + interval '12 hours'")
  await owner.query("UPDATE expense SET created_at = spent_on + interval '12 hours'")
  await owner.query("COMMIT")
  await database().$client.end()
  return count
}

/** The owners use the same email and password in both shops. */
async function copyOwners(from: Client, to: Client) {
  const { rows: people } = await from.query<{ id: string; name: string; email: string; two: boolean }>(
    "SELECT id, name, email, two_factor_enabled AS two FROM person WHERE role = 'owner' AND active",
  )
  for (const { id, name, email, two } of people) {
    await to.query(
      `INSERT INTO person (id, name, email, role, two_factor_enabled, email_verified)
       VALUES ($1, $2, $3, 'owner', $4, true)`,
      [id, name, email, two],
    )
    for (const [table, columns] of [
      ["account", ["account_id", "provider_id", "password"]],
      ["two_factor", ["secret", "backup_codes", "verified"]],
    ] as const) {
      const { rows } = await from.query<Record<string, unknown>>(
        `SELECT ${columns.join(", ")} FROM ${table} WHERE user_id = $1`,
        [id],
      )
      for (const row of rows) {
        await to.query(
          `INSERT INTO ${table} (user_id, ${columns.join(", ")}) VALUES ($1, ${columns.map((_, index) => `$${index + 2}`).join(", ")})`,
          [id, ...columns.map((column) => row[column])],
        )
      }
    }
  }
  return people.length
}

const example = new Client(inDatabase(setting("DATABASE_OWNER_URL"), NAME))
process.env.DATABASE_URL = inDatabase(setting("DATABASE_URL"), NAME)
await example.connect()
try {
  const { rows } = await example.query<{ isExample: boolean; orders: number }>(
    'SELECT is_example AS "isExample", (SELECT count(*)::int FROM orders) AS orders FROM shop_state',
  )
  const [state] = rows
  if (!state?.isExample && state?.orders !== 0)
    throw new Error("There are orders that this script did not make")
  // This looks at the name of the database once more, so it comes before every change.
  await emptyEverything(example)
  await example.query("UPDATE shop_state SET is_example = true")
  await copyCatalog(example, { withExamplePrices: true })
  console.log(`The example shop has ${await fill(example, dayOf(new Date()))} invented orders.`)

  if (NAME === "shop_example") {
    const real = new Client(setting("DATABASE_OWNER_URL"))
    await real.connect()
    try {
      const owners = await copyOwners(real, example)
      console.log(
        owners > 0 ? "Sign in with the same email and password." : "The real shop has no owner yet.",
      )
    } finally {
      await real.end()
    }
  }
} finally {
  await example.end()
}
