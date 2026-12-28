const choice = (name: string): string => `name=${encodeURIComponent(name.trim())}`

/** The page that explains the signs of a name. */
export const signsPage = (name: string) => `/name-in-hieroglyphs?${choice(name)}` as const

/** The page of a piece, with the name already filled in. */
export const namedPiecePage = (slug: string, name: string) => `/product/${slug}?${choice(name)}` as const
