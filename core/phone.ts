import { westernDigits } from "./typed-number"

/**
 * A typed phone number in the one form that every country understands, such as +201001234567, or null when it cannot be
 * one. A number without a country is Egyptian.
 */
export function readPhone(typed: string): string | null {
  const digits = westernDigits(typed).replace(/[\s()./-]/g, "")
  const international = digits.replace(/^00/, "+")
  if (/^\+[1-9]\d{6,14}$/.test(international)) return international.replace(/^\+200(?=1\d{9}$)/, "+20")
  // Egyptian mobile numbers have 11 digits and start with 01, and other Egyptian numbers start with 0 as well.
  if (/^01[0125]\d{8}$/.test(digits)) return `+2${digits}`
  if (/^1[0125]\d{8}$/.test(digits)) return `+20${digits}`
  if (/^0[2-9]\d{7,8}$/.test(digits)) return `+2${digits}`
  return null
}

/** The address that opens a chat with this number in WhatsApp. */
export const whatsAppLink = (phone: string): string => `https://wa.me/${phone.replace("+", "")}`
