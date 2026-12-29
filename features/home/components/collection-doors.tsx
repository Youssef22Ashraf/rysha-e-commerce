import { Link } from "@/components/link"
import { noFilter } from "@/core/product-filter"
import type { Collection } from "@/features/catalog/collections"
import { CollectionGround } from "@/features/catalog/components/collection-ground"
import { getCollections, getProducts } from "@/features/catalog/queries"
import { shopAddress } from "@/features/catalog/shop-address"
import { catalogText } from "@/features/catalog/text"
import { getText } from "@/lib/get-locale"

import { homeText } from "../text"

/** The two arts of the workshop. */
export async function CollectionDoors() {
  const collections = await getCollections()
  const text = await getText(homeText)
  return (
    <section aria-labelledby="collections" className="page-width">
      <h2 id="collections">{text.collections}</h2>
      <ul className="mt-10 grid gap-8 md:grid-cols-2">
        {collections.map((collection) => (
          <li key={collection.slug}>
            <CollectionGround collection={collection.slug}>
              <DoorText collection={collection} />
            </CollectionGround>
          </li>
        ))}
      </ul>
    </section>
  )
}

async function DoorText({ collection: { slug, name, description } }: { collection: Collection }) {
  const subjects = new Set((await getProducts({ collection: slug })).map(({ subject }) => subject))
  const { subject: subjectNames } = await getText(catalogText)
  return (
    <div>
      <h3 className="text-3xl md:text-4xl">
        <Link
          href={`/collections/${slug}`}
          className="decoration-link-line decoration-2 underline-offset-8 hover:underline"
        >
          {name}
        </Link>
      </h3>
      <p className="mt-3 text-lg">{description}</p>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
        {[...subjects].map((subject) => (
          <li key={subject}>
            <Link
              href={shopAddress({
                filter: { ...noFilter, collection: [slug], subject: [subject] },
                sort: "featured",
              })}
              className="font-medium text-link"
            >
              {subjectNames[subject]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
