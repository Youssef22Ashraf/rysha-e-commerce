interface ButtonWordsProps {
  label: string
  /** When the same button stands in every row of a list: whose button it is. */
  about?: string
}

/**
 * The words of a button that stands in every row. Everybody sees the short label, and screen readers say whose button it
 * is. It is no `aria-label`, because a name in the letters of the other language needs its own `bdi`.
 */
export function ButtonWords({ label, about }: ButtonWordsProps) {
  if (!about) return label
  return (
    <>
      <span aria-hidden>{label}</span>
      <span className="sr-only">
        {label}: <bdi>{about}</bdi>
      </span>
    </>
  )
}
