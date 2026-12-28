import { useSyncExternalStore } from "react"

import { addLine, countPieces, parseCart, removeLine, setQuantity, type CartLine } from "@/core/cart"

const STORAGE_KEY = "rysha.cart.v1"

let lines: readonly CartLine[] | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

function read(): readonly CartLine[] {
  try {
    return parseCart(localStorage.getItem(STORAGE_KEY))
  } catch {
    // Some browsers block storage in private windows. The cart then lasts until the page is closed.
    return []
  }
}

const getLines = (): readonly CartLine[] => (lines ??= read())

function save(next: readonly CartLine[]) {
  lines = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Same as above: keep the cart in memory.
  }
  notify()
}

/** Another tab changed the cart, so read it again. */
function handleStorage({ key }: StorageEvent) {
  if (key !== STORAGE_KEY && key !== null) return
  lines = null
  notify()
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage)
  }
}

export const cart = {
  /** Returns how many pieces were added. It is fewer than asked when the largest quantity is reached. */
  add(line: CartLine): number {
    const before = countPieces(getLines())
    save(addLine(getLines(), line))
    return countPieces(getLines()) - before
  },
  setQuantity: (key: string, quantity: number) => save(setQuantity(getLines(), key, quantity)),
  remove: (key: string) => save(removeLine(getLines(), key)),
  clear: () => save([]),
}

/** The lines in the cart, or `null` until the saved cart has been read in the browser. */
export const useCartLines = (): readonly CartLine[] | null =>
  useSyncExternalStore(subscribe, getLines, () => null)
