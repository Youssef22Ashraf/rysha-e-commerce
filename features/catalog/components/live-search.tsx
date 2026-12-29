"use client"

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type SyntheticEvent } from "react"

import { SearchForm } from "@/components/search-form"
import { pageOf, SEARCH_FIELD } from "@/lib/pages"
import { usePage } from "@/lib/use-locale"

const TYPING_PAUSE = 300

interface LiveSearchProps {
  /** The words of the pieces that are shown. */
  words: string
  onSearch: (words: string) => void
  className?: string
}

/** Searches as soon as the visitor stops typing. */
export function LiveSearch({ words, onSearch, className }: LiveSearchProps) {
  const field = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState(words)
  const [lastWords, setLastWords] = useState(words)

  // The cart slides over the shop and has its own address. A search waits until it is closed.
  const isUnderCart = usePage() === "/cart"

  // The words can change without typing, for example when the visitor goes back. When the cart opens, a search that
  // is still on its way stops. What the visitor typed stays, and is searched again later.
  if (words !== lastWords) {
    setLastWords(words)
    if (!isUnderCart && words !== typed.trim()) setTyped(words)
  }

  const search = useEffectEvent(onSearch)
  useEffect(() => {
    const wanted = typed.trim()
    if (wanted === words) return
    const timer = isUnderCart ? undefined : setTimeout(() => search(wanted), TYPING_PAUSE)
    // Someone who follows a link or goes back before the pause is over wants to be there. Only the cart leads back
    // to the search.
    const stopForLink = (event: MouseEvent) => {
      const page = pageOpenedBy(event)
      if (!page) return
      clearTimeout(timer)
      if (page !== "/cart") setTyped(words)
    }
    const stopForHistory = () => {
      if (!isUnderCart) setTyped(words)
    }
    document.addEventListener("click", stopForLink)
    window.addEventListener("popstate", stopForHistory)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("click", stopForLink)
      window.removeEventListener("popstate", stopForHistory)
    }
  }, [typed, words, isUnderCart])

  useLayoutEffect(() => {
    if (!field.current) return
    // A visitor can type before the scripts of the page have loaded. Without that there is nothing to change,
    // and React would do it later, over the words of the next search.
    if (field.current.value !== field.current.defaultValue) setTyped(field.current.value)
    // The magnifier in the header leads here. Without #search, Back returns to where the visitor was in the list.
    if (window.location.hash === `#${SEARCH_FIELD}`) {
      field.current.focus()
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
    }
  }, [])

  function searchNow(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    if (typed.trim() !== words) onSearch(typed.trim())
    // Makes the keyboard of a phone go away, so the pieces can be seen.
    if (window.matchMedia("(pointer: coarse)").matches) field.current?.blur()
  }

  return (
    <SearchForm
      ref={field}
      id={SEARCH_FIELD}
      value={typed}
      onChange={(event) => setTyped(event.target.value)}
      onSubmit={searchNow}
      className={className}
    />
  )
}

function pageOpenedBy({ target, ctrlKey, metaKey, shiftKey }: MouseEvent) {
  // With one of these keys a link opens in a new tab or window, and the visitor stays here.
  if (ctrlKey || metaKey || shiftKey || !(target instanceof Element)) return undefined
  const link = target.closest<HTMLAnchorElement>('a[href^="/"]:not([href*="#"])')
  return link ? pageOf(link.pathname) : undefined
}
