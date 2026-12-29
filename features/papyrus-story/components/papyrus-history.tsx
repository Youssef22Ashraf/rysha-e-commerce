import { getText } from "@/lib/get-locale"

import { sources } from "../sources"
import { storyText } from "../text"

export async function PapyrusHistory() {
  const text = await getText(storyText)
  return (
    <section aria-labelledby="history" className="page-width">
      <h2 id="history">{text.historyTitle}</h2>
      <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
        {text.history.map(({ year, text }) => (
          <li key={year} className="border-t-2 border-link-line pt-4">
            <h3 className="text-xl">{year}</h3>
            <p className="mt-2 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-16 text-xl">{text.sources}</h3>
      <ul lang="en" dir="ltr" className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-muted-foreground">
        {sources.map(({ title, url }) => (
          <li key={url}>
            <a href={url} className="inline-block py-1 text-link">
              {title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
