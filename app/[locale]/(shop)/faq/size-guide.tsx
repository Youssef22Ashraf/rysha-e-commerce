import { pieceText } from "@/features/catalog/text"
import { getLocale } from "@/lib/get-locale"

import { sizeGuideText } from "./size-guide-text"

const sizes = [
  { id: "small", widthCm: 20, heightCm: 30 },
  { id: "medium", widthCm: 30, heightCm: 40 },
  { id: "large", widthCm: 60, heightCm: 70 },
  { id: "huge", widthCm: 70, heightCm: 100 },
  { id: "door", widthCm: 100, heightCm: 200 },
] as const

/** What the sizes compare to, and where they fit. */
export async function SizeGuide() {
  const locale = await getLocale()
  const text = sizeGuideText[locale]
  return (
    <table className="mt-5 w-full text-start text-sm sm:text-base">
      <thead>
        <tr className="border-b">
          <th className="py-2 pe-4 text-start font-medium">{text.size}</th>
          <th className="py-2 pe-4 text-start font-medium">{text.asBigAs}</th>
          <th className="py-2 text-start font-medium">{text.goodFor}</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {sizes.map(({ id, ...size }) => {
          const [like, place] = text[id]
          return (
            <tr key={id}>
              <th scope="row" className="py-3 pe-4 text-start font-normal whitespace-nowrap">
                {pieceText[locale].size(size)}
              </th>
              <td className="py-3 pe-4">{like}</td>
              <td className="py-3">{place}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
