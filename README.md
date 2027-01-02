# Rysha

The online shop for Rysha (ريشة): handmade papyrus art, Arabic calligraphy and custom certificates from Egypt.

## Run it on your computer

You need [Node.js 24](https://nodejs.org) and pnpm (`npm install --global pnpm`). Keep the project outside synced
folders such as OneDrive, because the installed packages contain tens of thousands of files.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000. The shop needs no database. The dashboard at http://localhost:3000/dashboard does:

```bash
pnpm db:start                   # needs PostgreSQL 17 or later on your computer
pnpm db:owner you@example.com   # prints the link for the first owner
```

| Command                       | What it does                                                                |
| ----------------------------- | --------------------------------------------------------------------------- |
| `pnpm dev`                    | Runs the shop and updates it while you edit                                 |
| `pnpm check`                  | Checks types, code style, formatting, the shop rules and the database       |
| `pnpm build && pnpm test:e2e` | Builds the real shop and clicks through it like a visitor                   |
| `pnpm format`                 | Formats every file                                                          |
| `pnpm db:start`, `db:stop`    | Starts and stops the database of your computer, and updates its tables      |
| `pnpm db:owner <email>`       | Makes a link for an owner: the first one, or one who lost password or phone |
| `pnpm db:example`             | Fills a second shop with invented orders, to try the dashboard              |
| `pnpm db:generate`            | Writes a migration after a change in `server/db/schema`                     |

## Settings

| Name                 | What it does                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `SITE_URL`           | The public address, such as `https://example.com`. Set it only in production, when we open. |
| `DATABASE_URL`       | The database, for the role that may only read and write                                     |
| `DATABASE_OWNER_URL` | The same database, for the role that owns the tables. Only the scripts use it               |
| `BETTER_AUTH_URL`    | Where people open the dashboard                                                             |
| `BETTER_AUTH_SECRET` | Protects the sign-in                                                                        |

Without `SITE_URL`, every page asks search engines to stay away, so unfinished work never shows up in Google. Without
`DATABASE_URL`, the addresses of the dashboard do not exist. [.env.example](.env.example) explains every setting, and
`pnpm db:start` writes those of the database into `.env.local`.

## How the code is organised

Each layer may only use the layers below it. The linter enforces this.

| Folder        | What belongs there                                                                    |
| ------------- | ------------------------------------------------------------------------------------- |
| `app/`        | One file per page address. Loads data and puts features together, nothing else        |
| `features/`   | Parts of the shop, such as `catalog`, `cart`, `checkout`, `home` and `dashboard`      |
| `server/`     | The database, the sign-in, and everything that changes orders, money or stock         |
| `components/` | Shared layout and interface parts that know nothing about the shop                    |
| `lib/`        | Site details, page addresses, languages and small helpers                             |
| `core/`       | Shop rules such as money, cart, prices and search. Plain TypeScript with tests        |
| `tests/`      | Browser tests for real journeys, tests with a real database, and a check of all texts |

Three rules keep money correct:

- Amounts are whole numbers of cents or piastres, never decimals.
- `core/pricing.ts` is the only place that calculates what a customer pays.
- The cart remembers which piece was chosen, never its price.

These are samples until the price sheet is ready: the prices in `features/catalog/pieces`, the
delivery fee in `core/pricing.ts` and the price ranges in `core/product-filter.ts`.

`core/hieroglyphs.ts` turns a name into hieroglyphs with the letter key of the workshop. The page
`/name-in-hieroglyphs` shows the whole key, so anyone can check it without reading code.

The choices a visitor makes live in the page address: `/shop?q=lotus` for a search, `/shop?collection=islamic&size=30x40`
for filters, `/product/the-zodiac?size=70x100` for a size and `?name=Sara` for a name. Such a link can be shared, saved
and opened again.

`core/search.ts` decides what a search finds. It forgives small spelling mistakes and knows the many ways to write the
same Arabic word. `features/catalog/search-words.ts` decides which texts of a piece are searched: those of both languages
at once, and words that people search for but that our texts do not have, such as "koran" or "gift". Extra words for one
piece are with the piece.

The cart has an address too. Opened from a page of the shop, it unrolls over that page (`app/[locale]/(shop)/@drawer`), and
Back closes it. A refresh or a direct link shows it as a page of its own (`app/[locale]/(shop)/cart`).

## The dashboard

`/dashboard` is for the people who run the shop: orders, payments and spending, what has to be made, pieces and the
shelf, and charts about all of it. It is part of the shop, so it shares its languages, themes, money rules and design.

- **Every way in is a door.** Only `features/**/actions.ts` and `queries.ts` may use `server/`, and only through
  `server/gate.ts`. Each door names the one permission that it needs, checks what was typed, and answers with a result
  instead of an error. `tests/database/doors.test.ts` tries every door with every role.
- **Roles** are in `core/permissions.ts`. Owners see everything. Staff work with orders, payments and the shelf, without
  totals. Artists only see what has to be made, without the customers.
- **The steps of an order and its money** are rules in `core/order.ts`, and the database refuses what breaks them too.
  Changes run in `SERIALIZABLE` transactions, so two people can never sell the last piece twice.
- **Money is never deleted.** A wrong payment is crossed out, with the name of the person and the time. The history only
  grows, and the role of the running shop cannot change it.
- **Pounds and dollars are never added up.** Every chart shows one currency. "Sales" counts orders on their day, without
  delivery and without lost orders. "Received" counts payments on the day the money came.
- **Invented numbers say so.** `pnpm db:example` fills `shop_example`, and every page there has a banner. The real shop
  starts empty. The tests use `shop_test` and `shop_browser`.

To change a table, edit `server/db/schema`, run `pnpm db:generate` and read the SQL that it wrote. First add the new
column, release, and only later remove the old one, because the running shop uses the tables until the new one is ready.
A migration that was merged never changes again.

## Two languages

Every page exists in English and in Arabic: `/shop` is English and `/ar/shop` is Arabic. Both come from the same file
in `app/[locale]`. The pages of the shop are in `(shop)`, which is not part of any address.

- Texts are in files that end in `text.ts` or `text.tsx`, next to the feature or page that shows them, with English and
  Arabic side by side. The names of the pages are in `lib/site.ts`, and the texts of the collections and pieces are in
  `collections.ts` and `pieces` in `features/catalog`.
- The type check fails when a text exists in only one language, and `tests/texts.test.ts` compares the lists.
- Server Components read them with `await getText(aboutText)`, and Client Components with `useText(cartText)`.
- Link to pages with `components/link.tsx`, which keeps the visitor's language. The linter refuses `next/link`.
- Write styles for both directions: `ms-4` and `text-start`, not `ml-4` and `text-left`.
- [app/fonts](app/fonts/README.md) explains the Arabic fonts.

## How the shop looks

The design comes from the workshop: sheets of papyrus on the maroon of the logo, with dark lines and flat
colours.

- Colours, type sizes and the shared styles are at the top of `app/globals.css`. Everything inside `on-maroon` or
  `on-papyrus` changes its colours by itself.
- The logo has three forms, and each has its own place. The word ريشة, with a feather as its first letter, is the logo:
  `public/images/rysha-logo.svg` for light surfaces and `rysha-logo-on-maroon.svg` for the header. The feather that ends
  in a brush is the small sign, for browser tabs and home screens (`app/icon.svg`). The name in hieroglyphs is the seal,
  which closes every page in the footer.
- There is a light and a dark theme. The shop follows the device until the visitor chooses (`lib/theme.ts`). Use the
  names of the colours, such as `bg-card` or `text-foreground`, and a new part works in both. Sheets of papyrus have
  the same colours by day and by night.
- `components/papyrus` draws a sheet strip by strip, in any size, from small photos of our own papyrus, natural and
  aged. `UnrollingSheet` opens a sheet like a real roll. The cart and the order use it. What people open many times,
  such as the phone menu and the filters, stays quick.
- `components/hieroglyphs` holds the signs. Their outlines come from an open font, and its licence is next to them.
- `features/papyrus-story` shows how papyrus is made while the visitor scrolls. `tell-story.ts` keeps all scenes on
  one [GSAP](https://gsap.com) timeline, where one unit of time is one step.
- `features/glow` shows a piece that holds light and shines when the lamp goes out. `relief.webp` keeps how bright and
  how high each place is, and `relief.ts` draws it from the side where the visitor stands. Without a graphics chip, or
  with less motion, `still.webp` shows the same light. A section in the dark uses the colours of `on-night`.
- A drawing never stands in for a product. A piece without a photo shows an empty sheet and says so.
- A piece is always shown whole, because a cut photo could cut a verse. In a list all sheets are equally high, and a
  piece that hangs across gets two places. `features/catalog/pieces` has one file for each of the two arts.
- `components/signature` writes the signature of the artist when it comes into view. The drawing is not in this
  repository. It comes from `private/signature.json`, and without this file the pages simply show nothing there.
- Photos of the pieces are in `public/products`, and their width and height in `pieces`. A test compares the two. Add
  the original file, at least 2,000 pixels wide, because visitors can enlarge it to four times the size of their
  screen. Next.js makes the smaller copies. Remove the place where the photo was taken first (in Windows: Properties,
  Details, Remove Properties), because everyone can open the file.
- `photo-viewer.tsx` in `features/catalog` shows a photo on the whole screen. It is a `dialog` of the browser, so
  Escape and the Back button of Android close it. `photo-gestures.ts` follows fingers, mouse and keys, and
  `core/photo-view.ts` calculates where the photo goes.
- Nothing moves for visitors who asked their device for less motion.

## How a change reaches customers

1. Create a branch from `develop`, for example `feature/arabic`.
2. Open a pull request into `develop`. The checks must pass before it is merged.
3. When `develop` is ready to release, open a pull request into `master`. `master` is production.

An urgent fix starts from `master` and is merged into `develop` as well.
