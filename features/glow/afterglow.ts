/** What the lamp and the material do, in seconds and without a browser, so it can be tested. */
export interface Glow {
  /** How much light the material holds. */
  readonly charge: number
  /** How well the eyes see it: nothing in a lit room, and more with every moment in the dark. */
  readonly seen: number
  /** How long the lamp has been out. */
  readonly dark: number
}

/** The lamp was on for a long time. */
export const charged: Glow = { charge: 1, seen: 0, dark: 0 }

/** The light never goes away completely while somebody looks. */
const FAINT = 0.5
const seconds = { toCharge: 1.2, toFade: 16, toSee: 0.7, toDazzle: 0.12 }
const BEFORE_RISING = 0.6
const RISING = 2.8

/** Moves a value towards its end, at the same speed on slow and on fast screens. */
export const approach = (value: number, end: number, passed: number, duration: number) =>
  end + (value - end) * Math.exp(-passed / duration)

export function glowAfter({ charge, seen, dark }: Glow, passed: number, isLightOn: boolean): Glow {
  return isLightOn
    ? {
        charge: approach(charge, 1, passed, seconds.toCharge),
        seen: approach(seen, 0, passed, seconds.toDazzle),
        dark: 0,
      }
    : {
        charge: approach(charge, FAINT, passed, seconds.toFade),
        seen: approach(seen, 1, passed, seconds.toSee),
        dark: dark + passed,
      }
}

/** The shapes lie flat first, and then stand up slowly. */
export function riseOf({ dark }: Glow): number {
  const part = Math.min(Math.max((dark - BEFORE_RISING) / RISING, 0), 1)
  return part * part * (3 - 2 * part)
}
