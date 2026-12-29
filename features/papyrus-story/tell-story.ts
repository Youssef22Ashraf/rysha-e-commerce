import gsap from "gsap"

/**
 * The scenes of the story on one timeline. One unit of time is one step: step 3 lasts from 3 to 4.
 * A scene changes between two steps, from SETTLED until a little after the next step begins.
 */
export const SETTLED = 0.8

/** The strips that run down lie side by side. These are their other places, counted from the middle one. */
const fromMiddle = (index: number, strips: readonly unknown[]) => index - (strips.length - 1) / 2
const apart = (percent: number) => (index: number, _: Element, strips: Element[]) =>
  fromMiddle(index, strips) * percent
const oneByOne = (value: number) => (index: number) => (index % 2 === 0 ? value : -value)

export function tellStory(stage: Element): gsap.core.Timeline {
  const select = gsap.utils.selector(stage)
  const part = (...names: string[]) => select(names.map((name) => `[data-part="${name}"]`).join())
  const stripsDown = select('[data-layer="down"] > *')
  const stripsAcross = select('[data-layer="across"] > *')

  gsap.set(part("stem", "sheet", "basin", "waves", "press", "drop"), { autoAlpha: 0 })
  gsap.set(part("sheet"), { "--fresh": 1, "--shadow": 0 })
  gsap.set(part("stem"), { svgOrigin: "240 284", scaleX: 0.06, scaleY: 0.65 })
  gsap.set(stripsDown, { xPercent: apart(-65), scaleX: 0.29 })
  gsap.set(stripsAcross, { xPercent: oneByOne(112), autoAlpha: 0, backgroundColor: "rgb(224, 211, 166)" })
  gsap.set(part("basin"), { svgOrigin: "240 300", scale: 0.94 })
  gsap.set(part("press"), { svgOrigin: "240 300", scale: 1.2 })
  gsap.set(part("drop"), { y: 34 })
  gsap.set(part("stencil"), { x: 90, autoAlpha: 0 })
  gsap.set(part("colour"), { autoAlpha: 0 })

  const story = gsap.timeline({ paused: true, defaults: { duration: 0.3, ease: "power1.inOut" } })

  // 1. One stem is taken out of the water, and its skin comes off.
  story
    .to(part("neighbours", "marshWater"), { y: 90, autoAlpha: 0 }, 0.8)
    .to(part("sun"), { transformOrigin: "50% 50%", scale: 0.5, autoAlpha: 0 }, 0.8)
    .to(part("middlePlant"), { autoAlpha: 0, duration: 0.05 }, 0.86)
    .to(part("stem"), { autoAlpha: 1, duration: 0.05 }, 0.82)
    .to(part("stem"), { scaleX: 1, scaleY: 1, duration: 0.3 }, 0.84)
    .set(part("sheet"), { autoAlpha: 1 }, 1.15)
    .to(part("skinLeft"), { svgOrigin: "240 530", x: -74, rotation: -11 }, 1.18)
    .to(part("skinRight"), { svgOrigin: "240 530", x: 74, rotation: 11 }, 1.18)
    .to(part("stemEnd"), { autoAlpha: 0, duration: 0.08 }, 1.18)

  // 2. The inside falls into strips.
  story
    .to(part("skinLeft"), { x: -190, y: 60, autoAlpha: 0 }, 1.8)
    .to(part("skinRight"), { x: 190, y: 60, autoAlpha: 0 }, 1.8)
    .to(stripsDown, { xPercent: apart(27), yPercent: oneByOne(2), scaleX: 0.78, duration: 0.4 }, 1.85)

  // 3. The strips lie in water.
  story
    .to(part("basin"), { autoAlpha: 1, scale: 1 }, 2.8)
    .to(
      stripsDown,
      { xPercent: apart(13), yPercent: oneByOne(-1.5), scaleX: 0.66, scaleY: 0.86, rotation: oneByOne(1.6) },
      2.85,
    )
    .to(part("waves"), { autoAlpha: 1 }, 2.95)
    .fromTo(part("waves"), { x: -14 }, { x: 14, duration: 0.95, ease: "none" }, 2.95)
    .to(part("sheet"), { "--fresh": 0.45, duration: 0.6, ease: "none" }, 3.15)

  // 4. They are laid side by side, and a second layer goes across.
  story
    .to(part("waves"), { autoAlpha: 0, duration: 0.15 }, 3.8)
    .to(part("basin"), { autoAlpha: 0, scale: 0.94, duration: 0.2 }, 3.85)
    .to(
      stripsDown,
      { xPercent: 0, yPercent: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 0.18, stagger: 0.02 },
      3.9,
    )
    .to(part("sheet"), { "--shadow": 1 }, 4.1)
    .to(stripsAcross, { autoAlpha: 1, duration: 0.04, stagger: 0.045 }, 4.25)
    .to(stripsAcross, { xPercent: 0, duration: 0.12, stagger: 0.045, ease: "power2.out" }, 4.25)

  // 5. The press squeezes the water out.
  story
    .to(part("press"), { autoAlpha: 1, duration: 0.12 }, 4.85)
    .to(part("press"), { scale: 1, ease: "power2.in" }, 4.85)
    .to(part("screw"), { svgOrigin: "240 300", rotation: 540, duration: 0.6, ease: "none" }, 5.1)
    .to(part("drop"), { autoAlpha: 1, y: -8, duration: 0.2, stagger: 0.02, ease: "power1.out" }, 5.15)
    .to(part("drop"), { autoAlpha: 0, y: -34, duration: 0.15, stagger: 0.02, ease: "power1.in" }, 5.4)
    // Under the press, the two layers become one: the strips across let the others shine through.
    .set(part("sheet"), { "--fresh": 0 }, 5.4)
    .set(stripsAcross, { backgroundColor: "rgba(224, 211, 166, 0)" }, 5.4)

  // 6. A stencil is laid on the sheet, its colour goes on, and the next stencil follows.
  story
    .to(part("press"), { scale: 1.2, duration: 0.2, ease: "power1.in" }, 5.8)
    .to(part("press"), { autoAlpha: 0, duration: 0.12 }, 5.88)
    // The picture is finished before 6.44, because then the stage of a wide screen starts to scroll away.
    .to(part("stencil"), { x: 0, autoAlpha: 1, duration: 0.06, stagger: 0.16, ease: "power2.out" }, 5.93)
    .to(part("colour"), { autoAlpha: 1, duration: 0.05, stagger: 0.16, ease: "none" }, 5.99)
    .to(part("stencil"), { x: -90, autoAlpha: 0, duration: 0.06, stagger: 0.16, ease: "power2.in" }, 6.04)

  // The last scene stays until the end of its step.
  return story.set({}, {}, 7)
}
