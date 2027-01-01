/** The 27 governorates of Egypt, with the codes of ISO 3166-2. */
export const governorates = [
  "C",
  "GZ",
  "ALX",
  "KB",
  "SHR",
  "DK",
  "GH",
  "MNF",
  "BH",
  "KFS",
  "DT",
  "PTS",
  "IS",
  "SUZ",
  "FYM",
  "BNS",
  "MN",
  "AST",
  "SHG",
  "KN",
  "LX",
  "ASN",
  "BA",
  "JS",
  "SIN",
  "MT",
  "WAD",
] as const
export type Governorate = (typeof governorates)[number]

/** The countries in the list of the order form. The names come from the computer, in every language. */
export const countries =
  "EG SA AE KW QA BH OM JO LB IQ PS SY YE LY TN DZ MA SD TR US CA GB IE DE FR IT ES PT NL BE LU CH AT SE NO DK FI IS PL CZ SK HU RO BG GR CY MT HR SI RS UA RU JP KR CN HK TW SG MY ID TH VN PH IN PK BD LK AU NZ ZA NG KE ET GH TZ BR AR CL CO PE MX CR PA".split(
    " ",
  )

/** In addresses, for orders from Egypt when nobody wrote the governorate down. */
export const NO_GOVERNORATE = "EG-none"

export const isCountry = (code: string): boolean => countries.includes(code)
