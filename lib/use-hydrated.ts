import { useSyncExternalStore } from "react"

const neverChanges = () => () => {}

/**
 * False until the scripts of the page have loaded. A browser lets visitors tick a box before that moment, but
 * React never hears about it. The page would then show one choice and use another, so such parts stay `inert`.
 */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  )
