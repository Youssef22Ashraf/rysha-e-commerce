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

## How the code is organised

Each layer may only use the layers below it. The linter enforces this.

| Folder        | What belongs there                                                              |
| ------------- | ------------------------------------------------------------------------------- |
| `app/`        | One file per page address. Loads data and puts features together, nothing else  |
| `features/`   | Parts of the shop, such as `catalog`, `cart`, `checkout` and `custom-orders`    |
| `components/` | Shared layout and interface parts that know nothing about the shop              |
| `core/`       | Shop rules: money, cart and prices. Plain TypeScript with a test for every rule |
| `lib/`        | Site details, checked links and small helpers                                   |
| `tests/e2e/`  | Browser tests for real customer journeys                                        |

Three rules keep money correct:

- Amounts are whole numbers of cents or piastres, never decimals.
- `core/pricing.ts` is the only place that calculates what a customer pays.
- The cart remembers which piece was chosen, never its price.

The prices in `features/catalog/sample-products.ts` and the delivery fee in `core/pricing.ts` are samples.

## How a change reaches customers

1. Create a branch from `develop`, for example `feature/arabic`.
2. Open a pull request into `develop`. The checks must pass before it is merged.
3. When `develop` is ready to release, open a pull request into `master`. `master` is production.

An urgent fix starts from `master` and is merged into `develop` as well.
