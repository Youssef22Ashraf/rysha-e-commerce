import { Info, Plus } from "lucide-react"
import Image from "next/image"

import { Panel } from "@/components/charts/chart-panel"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { comma, type Locale } from "@/core/locale"
import { formatMoney, money } from "@/core/money"
import { isRunningOut } from "@/core/stock"
import { formatCount } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { cn } from "@/lib/utils"

import { categoryColour } from "../../charts"
import { ButtonWords } from "../../components/button-words"
import { PageHead } from "../../components/page-head"
import type { Choices } from "../../filters"
import { newOrderText } from "../../orders/text"
import { getPieces, type Category, type PieceRow } from "../queries"
import { piecesText } from "../text"
import { CategoryForm } from "./category-form"
import { CountShelf } from "./count-shelf"

/** Every piece with its sizes, its prices, and what stands on the shelf. */
export async function Pieces({ choices }: { choices: Choices }) {
  const locale = await getLocale()
  const text = piecesText[locale]
  const { pieces, categories, canChange } = await getPieces()
  const onlyLow = choices.shelf === "low"
  const shown = onlyLow ? pieces.filter(({ active, sizes }) => active && sizes.some(isRunningOut)) : pieces
  return (
    <>
      <PageHead title={text.title} text={text.text}>
        <Button asChild variant="outline">
          <Link href={onlyLow ? "/dashboard/pieces" : "/dashboard/pieces?shelf=low"}>
            {onlyLow ? text.showAll : text.shelfFilter}
          </Link>
        </Button>
        {canChange && (
          <Button asChild>
            <Link href="/dashboard/pieces/new">
              <Plus aria-hidden="true" />
              {text.add}
            </Link>
          </Button>
        )}
      </PageHead>
      <p className="mb-6 flex items-start gap-2.5 text-sm">
        <Info aria-hidden="true" className="size-5 shrink-0" />
        {text.website}
      </p>
      {shown.length === 0 && (
        <p className="text-muted-foreground">{onlyLow ? text.nothingRunsOut : text.nothingYet}</p>
      )}
      <div className="grid gap-4 xl:grid-cols-2">
        {shown.map((piece) => (
          <PiecePanel
            key={piece.id}
            piece={piece}
            category={categories.find(({ id }) => id === piece.categoryId)}
            canChange={canChange}
            locale={locale}
          />
        ))}
      </div>
      {canChange && <Categories categories={categories} locale={locale} />}
    </>
  )
}

const Swatch = ({ colour }: { colour: number }) => (
  <span
    aria-hidden="true"
    className="size-3 shrink-0 rounded-[2px]"
    style={{ backgroundColor: categoryColour(colour) }}
  />
)

interface PiecePanelProps {
  piece: PieceRow
  category: Category | undefined
  canChange: boolean
  locale: Locale
}

function PiecePanel({ piece, category, canChange, locale }: PiecePanelProps) {
  const text = piecesText[locale]
  const { id, nameEn, nameAr, photo, takesName, active, sizes } = piece
  const name = locale === "ar" ? nameAr : nameEn
  return (
    <Panel>
      <div className="flex items-start gap-4">
        {photo && (
          <Image src={photo} alt="" width={60} height={80} className="h-20 w-15 rounded-md object-cover" />
        )}
        <div className="min-w-0 grow">
          <h2>
            <bdi>{name}</bdi>
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {category && (
              <span className="flex items-center gap-2">
                <Swatch colour={category.colour} />
                {locale === "ar" ? category.nameAr : category.nameEn}
              </span>
            )}
            {takesName && <span>{text.takesName}</span>}
            {!active && <span className="font-medium text-alert">{text.notOffered}</span>}
          </p>
        </div>
        {canChange && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/pieces/${id}`}>
              <ButtonWords label={text.change} about={name} />
            </Link>
          </Button>
        )}
      </div>
      <ul className="mt-3 divide-y">
        {sizes.map((size) => (
          <Size key={size.id} name={name} size={size} locale={locale} />
        ))}
      </ul>
    </Panel>
  )
}

interface SizeProps {
  /** Of the piece. */
  name: string
  size: PieceRow["sizes"][number]
  locale: Locale
}

function Size({ name, size, locale }: SizeProps) {
  const text = piecesText[locale]
  const { id, widthCm, heightCm, priceEgp, priceUsd, available, active } = size
  const sizeName = newOrderText[locale].sizeName(widthCm, heightCm)
  const prices = [
    priceEgp === null ? null : formatMoney(money(priceEgp, "EGP"), locale),
    priceUsd === null ? null : formatMoney(money(priceUsd, "USD"), locale),
  ].filter((price) => price !== null)
  return (
    <li
      className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5", !active && "text-muted-foreground")}
    >
      <span className="min-w-0 grow basis-22">
        <span className="block font-medium">{sizeName}</span>
        {!active && <span className="text-sm">{text.notOffered}</span>}
      </span>
      <span className="min-w-0 basis-22 text-sm tabular-nums">
        {prices.length === 0 ? (
          <span className="text-muted-foreground">{text.noPrice}</span>
        ) : (
          prices.map((price) => (
            <span key={price} className="block">
              {price}
            </span>
          ))
        )}
      </span>
      <span className="min-w-0 basis-28 text-sm">
        {available === null ? (
          <span className="text-muted-foreground">{text.madeToOrder}</span>
        ) : active && available === 0 ? (
          <span className="font-medium text-alert">{text.soldOut}</span>
        ) : (
          <>
            {text.shelf}: <span className="text-base font-semibold">{formatCount(available, locale)}</span>
          </>
        )}
      </span>
      <CountShelf sizeId={id} about={`${name}${comma[locale]}${sizeName}`} available={available} />
    </li>
  )
}

function Categories({ categories, locale }: { categories: readonly Category[]; locale: Locale }) {
  const text = piecesText[locale]
  return (
    <Panel className="mt-4">
      <h2>{text.categories}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{text.categoriesText}</p>
      <ul className="mt-3 mb-4 divide-y">
        {categories.map((category) => (
          <li key={category.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
            <Swatch colour={category.colour} />
            <span className="min-w-0 grow">
              <bdi className="font-medium">{locale === "ar" ? category.nameAr : category.nameEn}</bdi>
              {!category.active && (
                <span className="ms-3 text-sm font-medium text-alert">{text.notOffered}</span>
              )}
            </span>
            <CategoryForm category={category} />
          </li>
        ))}
      </ul>
      <CategoryForm />
    </Panel>
  )
}
