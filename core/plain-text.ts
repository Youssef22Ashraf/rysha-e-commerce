import { z } from "zod"

// Characters that nobody sees, such as the ones that turn the direction of a text around. Zero-width joiners stay,
// because some Arabic and Persian words need them.
const invisible =
  /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g

/** Typed text without invisible characters and without extra spaces. Line breaks stay. */
export const plainText = (typed: string): string =>
  typed
    .normalize("NFC")
    .replaceAll("\r\n", "\n")
    .replace(invisible, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .trim()

const clean = (max: number) =>
  z
    .string()
    .max(max * 4, { abort: true })
    .transform(plainText)

/** One line of text that must be there. */
export const lineOfText = (max: number) =>
  clean(max)
    .transform((text) => text.replaceAll("\n", " "))
    .pipe(z.string().min(1).max(max))

/** One line of text, or null when nothing was typed. */
export const optionalLine = (max: number) =>
  clean(max)
    .transform((text) => text.replaceAll("\n", " "))
    .pipe(z.string().max(max))
    .transform((text) => text || null)

/** Text with line breaks, or null when nothing was typed. */
export const optionalText = (max: number) =>
  clean(max)
    .pipe(z.string().max(max))
    .transform((text) => text || null)
