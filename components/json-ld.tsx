/** Facts about the page in the format that search engines read. See https://schema.org */
export function JsonLd({ data }: { data: Readonly<Record<string, unknown>> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data })
  return (
    <script
      type="application/ld+json"
      // Without this, a text that contains "</script>" could end the block early.
      dangerouslySetInnerHTML={{ __html: json.replaceAll("<", "\\u003c") }}
    />
  )
}
