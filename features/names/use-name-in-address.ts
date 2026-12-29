import { useEffect } from "react"

import { changeAddress } from "@/lib/address"
import { usePage } from "@/lib/use-locale"

const TYPING_PAUSE = 400

/**
 * The address follows the name, so the page can be shared, saved and opened in the other language.
 * Returns a function that does not wait for a pause in the typing. Call it before the visitor goes somewhere else.
 */
export function useNameInAddress(name: string, nameInAddress: string) {
  // The cart slides over the page and has its own address.
  const isUnderCart = usePage() === "/cart"
  const wanted = name.trim()
  const isDone = isUnderCart || wanted === nameInAddress

  useEffect(() => {
    if (isDone) return
    const timer = setTimeout(() => changeAddress("name", wanted), TYPING_PAUSE)
    return () => clearTimeout(timer)
  }, [wanted, isDone])

  return () => {
    if (!isDone) changeAddress("name", wanted)
  }
}
