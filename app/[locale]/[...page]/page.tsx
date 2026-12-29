import { notFound } from "next/navigation"

/** Every address without a page of its own ends here, so visitors see our message in their language. */
export default function UnknownPage() {
  notFound()
}
