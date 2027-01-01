# Rysha

The online shop for Rysha (ريشة): handmade papyrus art, Arabic calligraphy and custom certificates from Egypt.

## Run it on your computer

You need [Node.js 24](https://nodejs.org) and pnpm (`npm install --global pnpm`). Keep the project outside synced
folders such as OneDrive, because the installed packages contain tens of thousands of files.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

| Command                       | What it does                                              |
| ----------------------------- | --------------------------------------------------------- |
| `pnpm dev`                    | Runs the shop and updates it while you edit               |
| `pnpm check`                  | Checks types, code style, formatting and the shop rules   |
| `pnpm build && pnpm test:e2e` | Builds the real shop and clicks through it like a visitor |
| `pnpm format`                 | Formats every file                                        |

## Settings

| Name       | What it does                                                                                |
| ---------- | ------------------------------------------------------------------------------------------- |
| `SITE_URL` | The public address, such as `https://example.com`. Set it only in production, when we open. |

Without `SITE_URL`, every page asks search engines to stay away, so unfinished work never shows up in Google.
[.env.example](.env.example) lists every setting.

## How the code is organised

Each layer may only use the layers below it. The linter enforces this.

| Folder        | What belongs there                                                             |
| ------------- | ------------------------------------------------------------------------------ |
| `app/`        | One file per page address. Loads data and puts features together, nothing else |
| `features/`   | Parts of the shop, such as `catalog`, `cart`, `checkout` and `home`            |
| `components/` | Shared layout and interface parts that know nothing about the shop             |
| `lib/`        | Site details, page addresses, languages and small helpers                      |
| `core/`       | Shop rules such as money, cart, prices and search. Plain TypeScript with tests |
| `tests/`      | Browser tests for real customer journeys, and a check of all texts             |

Three rules keep money correct:

- Amounts are whole numbers of cents or piastres, never decimals.
- `core/pricing.ts` is the only place that calculates what a customer pays.
- The cart remembers which piece was chosen, never its price.

These are samples until the price sheet is ready: the prices in `features/catalog/sample-products.ts`, the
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

The cart has an address too. Opened from a page of the shop, it unrolls over that page (`app/[locale]/@drawer`), and
Back closes it. A refresh or a direct link shows it as a page of its own (`app/[locale]/cart`).

## Two languages

Every page exists in English and in Arabic: `/shop` is English and `/ar/shop` is Arabic. Both come from the same file
in `app/[locale]`.

- Texts are in files that end in `text.ts` or `text.tsx`, next to the feature or page that shows them, with English and
  Arabic side by side. The names of the pages are in `lib/site.ts`, and the texts of the collections and pieces are in
  `collections.ts` and `sample-products.ts` in `features/catalog`.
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
- `components/papyrus` draws a sheet strip by strip, in any size, from two small pictures of fibres. `UnrollingSheet`
  opens a sheet like a real roll. The cart and the order use it. What people open many times, such as the phone menu
  and the filters, stays quick.
- `components/hieroglyphs` holds the signs. Their outlines come from an open font, and its licence is next to them.
- `features/papyrus-story` shows how papyrus is made while the visitor scrolls. `tell-story.ts` keeps all scenes on
  one [GSAP](https://gsap.com) timeline, where one unit of time is one step.
- A drawing never stands in for a product. A piece without a photo shows an empty sheet and says so.
- Photos of the pieces are in `public/products`. Add the original file, at least 2,000 pixels wide, because visitors can
  enlarge it to four times the size of their screen. Next.js makes the smaller copies. Remove the place where the photo
  was taken first (in Windows: Properties, Details, Remove Properties), because everyone can open the file.
- `photo-viewer.tsx` in `features/catalog` shows a photo on the whole screen. It is a `dialog` of the browser, so
  Escape and the Back button of Android close it. `photo-gestures.ts` follows fingers, mouse and keys, and
  `core/photo-view.ts` calculates where the photo goes.
- Nothing moves for visitors who asked their device for less motion.

## How a change reaches customers

1. Create a branch from `develop`, for example `feature/arabic`.
2. Open a pull request into `develop`. The checks must pass before it is merged.
3. When `develop` is ready to release, open a pull request into `master`. `master` is production.

An urgent fix starts from `master` and is merged into `develop` as well.
