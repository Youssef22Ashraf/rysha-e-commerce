import { history, sources } from "../content"

export function PapyrusHistory() {
  return (
    <section aria-labelledby="history" className="page-width">
      <h2 id="history">Forgotten, and found again</h2>
      <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
        {history.map(({ year, text }) => (
          <li key={year} className="border-t-2 border-link-line pt-4">
            <h3 className="text-xl">{year}</h3>
            <p className="mt-2 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-16 text-xl">Where we read this</h3>
      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-muted-foreground">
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
