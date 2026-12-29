import type { Metadata } from "next"

import { site } from "./site"

/** How a shared link looks in a chat. A page that sets its own image needs to repeat the rest. */
export const shareCard = { type: "website", siteName: site.name, url: "./" } satisfies Metadata["openGraph"]
