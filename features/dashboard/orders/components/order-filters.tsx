"use client"

import { Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useOptimistic, useState, useTransition } from "react"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { Field, Input, Select } from "@/components/ui/field"
import { channels, orderSteps } from "@/core/order"
import { addressIn, type PageAddress } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

import { channelNames, stepNames } from "../../text"
import { ordersText } from "../text"

const names = ["q", "group", "category", "channel", "currency", "place", "from", "to"] as const
type Name = (typeof names)[number]
export type OrderChoice = Partial<Record<Name, string>>

interface OrderFiltersProps {
  choices: OrderChoice
  categories: readonly { readonly slug: string; readonly name: string }[]
  /** Choices that come from a chart, as people read them: some days, a place or a currency. */
  extras: readonly { readonly names: readonly Name[]; readonly text: string }[]
}

export function OrderFilters({ choices, categories, extras }: OrderFiltersProps) {
  const locale = useLocale()
  const text = ordersText[locale]
  const router = useRouter()
  const [isPending, start] = useTransition()
  const [shown, show] = useOptimistic(choices)
  // Another address brings other words, and the field keeps the focus.
  const [words, setWords] = useState({ typed: choices.q ?? "", from: choices.q })
  if (words.from !== choices.q) setWords({ typed: choices.q ?? "", from: choices.q })

  const addressOf = (change: OrderChoice): PageAddress => {
    const all = { ...shown, ...change }
    const written = names.flatMap((name): [string, string][] => (all[name] ? [[name, all[name]]] : []))
    return written.length > 0 ? `/dashboard/orders?${new URLSearchParams(written)}` : "/dashboard/orders"
  }
  const choose = (change: OrderChoice) =>
    start(() => {
      show({ ...shown, ...change })
      router.push(addressIn(locale, addressOf(change)), { scroll: false })
    })

  const groups = Object.entries(text.groups)
  return (
    <div className="mb-5 space-y-3" aria-busy={isPending}>
      <div className="grid grid-cols-2 items-end gap-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <form
          role="search"
          className="max-sm:col-span-2"
          onSubmit={(event) => {
            event.preventDefault()
            choose({ q: words.typed.trim() })
          }}
        >
          <Field label={text.search}>
            {(field) => (
              <div className="relative">
                <Input
                  {...field}
                  name="q"
                  type="search"
                  value={words.typed}
                  onChange={({ currentTarget }) => setWords({ ...words, typed: currentTarget.value })}
                  placeholder={text.searchHint}
                  enterKeyHint="search"
                  className="pe-12"
                />
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  aria-label={text.search}
                  className="absolute inset-y-0 end-0"
                >
                  <Search />
                </Button>
              </div>
            )}
          </Field>
        </form>
        <Field label={text.state} className="max-sm:col-span-2">
          {(field) => (
            <Select
              {...field}
              value={shown.group ?? ""}
              onChange={({ currentTarget }) => choose({ group: currentTarget.value })}
            >
              <option value="">{text.all}</option>
              {groups.map(([group, name]) => (
                <option key={group} value={group}>
                  {name}
                </option>
              ))}
              <hr />
              {orderSteps.map((step) => (
                <option key={step} value={step}>
                  {stepNames[locale][step]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={text.category}>
          {(field) => (
            <Select
              {...field}
              value={shown.category ?? ""}
              onChange={({ currentTarget }) => choose({ category: currentTarget.value })}
            >
              <option value="">{text.allCategories}</option>
              {categories.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={text.channel}>
          {(field) => (
            <Select
              {...field}
              value={shown.channel ?? ""}
              onChange={({ currentTarget }) => choose({ channel: currentTarget.value })}
            >
              <option value="">{text.allChannels}</option>
              {channels.map((channel) => (
                <option key={channel} value={channel}>
                  {channelNames[locale][channel]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {extras.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {extras.map(({ names: removed, text: written }) => (
            <li key={written}>
              <Link
                href={addressOf(Object.fromEntries(removed.map((name) => [name, ""])))}
                aria-label={text.remove(written)}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/40 ps-3.5 pe-2.5 text-sm font-medium hover:bg-accent"
              >
                {written}
                <X aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
