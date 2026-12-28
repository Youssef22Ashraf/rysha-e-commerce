import { useSearchParams } from "next/navigation"

import { MAX_NAME_LENGTH } from "@/core/hieroglyphs"

/**
 * A link can bring a name along, such as /name-in-hieroglyphs?name=Sara.
 * Pages are built before anyone visits, so a component that uses this needs `Suspense` around it.
 */
export const useNameFromAddress = (): string =>
  (useSearchParams().get("name") ?? "").trim().slice(0, MAX_NAME_LENGTH)
