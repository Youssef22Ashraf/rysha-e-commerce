import { readCount, readPrice } from "@/core/typed-number"

/** Reads the fields of a form, and remembers the names of those that are wrong. */
export class TypedForm {
  readonly wrong: string[] = []
  readonly #data: FormData

  constructor(form: HTMLFormElement) {
    this.#data = new FormData(form)
    // The server checks this as well. Here, everything that is missing gets its mark at once.
    for (const field of form.querySelectorAll<HTMLInputElement>("[required]")) {
      if (!field.value.trim()) this.wrong.push(field.name)
    }
  }

  text(name: string): string {
    const value = this.#data.get(name)
    return typeof value === "string" ? value : ""
  }

  /** One of the values of a list. The server checks it again. */
  choice<T extends string>(name: string): T {
    return this.text(name) as T
  }

  isChecked(name: string): boolean {
    return this.#data.has(name)
  }

  /** A day, or null when the field is empty. */
  day(name: string): string | null {
    return this.text(name) || null
  }

  #must<T>(name: string, value: T | null, instead: T): T {
    if (value !== null) return value
    this.wrong.push(name)
    return instead
  }

  /** An amount in piastres or cents. */
  price(name: string): number {
    return this.#must(name, readPrice(this.text(name)), 0)
  }

  /** The same for a field that can stay empty. */
  optionalPrice(name: string): number | null {
    return this.text(name).trim() ? this.price(name) : null
  }

  count(name: string): number {
    return this.#must(name, readCount(this.text(name)), 0)
  }

  optionalCount(name: string): number | null {
    return this.text(name).trim() ? this.count(name) : null
  }
}
