"use client"

import { Search } from "lucide-react"
import Form from "next/form"
import type { ComponentProps } from "react"

import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { MAX_SEARCH_LENGTH } from "@/core/search"
import { addressIn, SEARCH_PARAM } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

interface SearchFormProps extends Pick<ComponentProps<"input">, "id" | "ref" | "value" | "onChange"> {
  onSubmit?: ComponentProps<"form">["onSubmit"]
  className?: string
}

/** Opens the shop with the pieces that have the words. It works before the scripts of the page have loaded too. */
export function SearchForm({ onSubmit, className, ...field }: SearchFormProps) {
  const locale = useLocale()
  const text = sharedText[locale]
  return (
    <Form
      action={addressIn(locale, "/shop")}
      role="search"
      onSubmit={onSubmit}
      className={cn(
        "flex h-13 rounded-s-full has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-ring",
        className,
      )}
    >
      <div className="flex min-w-0 grow rounded-s-full border border-e-0 bg-card">
        <input
          type="search"
          name={SEARCH_PARAM}
          aria-label={text.searchHint}
          placeholder={text.searchHint}
          maxLength={MAX_SEARCH_LENGTH}
          enterKeyHint="search"
          autoComplete="off"
          // Words follow their own letters, and an empty field follows the page.
          dir="auto"
          // Leaves room for the header, and for the title of the shop.
          className="min-w-0 grow scroll-mt-64 px-4 outline-none placeholder:text-muted-foreground placeholder-shown:text-ellipsis rtl:placeholder-shown:[direction:rtl] placeholder-shown:[&::-webkit-search-cancel-button]:hidden"
          {...field}
        />
      </div>
      <Button size="icon" aria-label={text.search} className="h-13 w-14 rounded-s-none">
        <Search />
      </Button>
    </Form>
  )
}
