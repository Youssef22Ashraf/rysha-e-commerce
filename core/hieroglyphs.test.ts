import { describe, expect, it } from "vitest"

import { writeName } from "./hieroglyphs"

const signsOf = (name: string): string =>
  writeName(name)
    .sounds.flatMap(({ signs }) => signs)
    .join(" ")

describe("writing a name in hieroglyphs", () => {
  it("reads the name of the shop the same way in both alphabets", () => {
    expect(signsOf("Rysha")).toBe("mouth twoReeds pool vulture")
    expect(signsOf("ريشة")).toBe(signsOf("Rysha"))
  })

  it.each([
    ["Khadija", "sieve vulture hand reed cobra vulture"],
    ["Youssef", "twoReeds quailChick foldedCloth reed viper"],
    ["Philip", "viper reed lion reed stool"],
    ["Nick", "water reed basket"],
    ["Schmidt", "pool owl reed hand loaf"],
    ["Max", "owl vulture basket foldedCloth"],
  ])("writes letters that make one sound with one sign: %s", (name, signs) => {
    expect(signsOf(name)).toBe(signs)
  })

  it.each([
    ["Charlotte", "pool vulture mouth lion lasso loaf reed"],
    ["Michael", "owl reed basket vulture reed lion"],
    ["Cecilia", "foldedCloth reed foldedCloth reed lion reed vulture"],
    ["Theo", "tetheringRope reed lasso"],
    ["Thomas", "loaf lasso owl vulture foldedCloth"],
  ])("listens to the letters that follow: %s", (name, signs) => {
    expect(signsOf(name)).toBe(signs)
  })

  it.each([
    ["Anna", "Ana"],
    ["Mohammed", "Mohamed"],
    ["José", "Jose"],
    ["Søren", "Soren"],
    ["Işıl", "Ishil"],
    ["Mary-Ann O’Neil", "Maryan Oneil"],
    ["مُحَمَّد", "محمد"],
    ["أسماء", "اسما"],
    ["عبد الرحمن", "عبدالرحمن"],
    ["علی", "علي"],
  ])("writes %s like %s", (name, plain) => {
    expect(signsOf(name)).toBe(signsOf(plain))
  })

  it("keeps a repeated Arabic letter, because each one is a sound of its own", () => {
    expect(signsOf("ممدوح")).toBe("owl owl hand quailChick twistedFlax")
  })

  it("has a sign for every letter of both alphabets", () => {
    for (const letter of "abcdefghijklmnopqrstuvwxyzابتثجحخدذرزسشصضطظعغفقكلمنهوي") {
      expect(writeName(letter), letter).toMatchObject({ sounds: [{ letters: letter }], unknown: [] })
    }
  })

  it("tells which letters it cannot write", () => {
    expect(writeName("R2-D2").unknown).toEqual(["2", "2"])
    expect(writeName("Анна")).toEqual({ sounds: [], unknown: ["а", "н", "н", "а"] })
  })

  it("writes nothing for an empty name", () => {
    expect(writeName("  ")).toEqual({ sounds: [], unknown: [] })
  })
})
