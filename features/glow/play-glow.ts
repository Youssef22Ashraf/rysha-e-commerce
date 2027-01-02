import { approach, charged, glowAfter, riseOf } from "./afterglow"
import { createRelief } from "./relief"
import relief from "./relief.webp"

/** How far a visitor can look around the shapes, as a part of the width of the picture. */
const REACH = { x: 0.07, y: 0.045 }
/** More points than this cost a phone much, and nobody sees them. */
const MOST_POINTS = 1.5e6

interface GlowPlayer {
  setLight: (isOn: boolean) => void
  stop: () => void
}

/**
 * Brings the glow on the canvas to life. Undefined where the browser cannot draw it well, for example without a
 * graphics chip. A browser may also take the chip away again, and then it calls `onLost`.
 */
export async function playGlow(
  canvas: HTMLCanvasElement,
  onLost: () => void,
): Promise<GlowPlayer | undefined> {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return
  const picture = new Image()
  picture.src = relief.src
  await picture.decode()
  const draw = createRelief(gl, picture)
  if (!draw) return

  let glow = charged
  let isLightOn = true
  let isInView = false
  let last = 0
  let frame = 0
  let eye = { x: 0, y: 0 }
  let pointer: typeof eye | undefined

  function next(time: number) {
    // After a pause, for example in another tab, the glow goes on from where it was.
    const passed = Math.min((time - last) / 1000, 0.1)
    last = time
    glow = glowAfter(glow, passed, isLightOn)
    // Without a mouse over it, the view sways by itself.
    const turn = glow.dark * 0.7
    const wanted = pointer ?? { x: Math.sin(turn) * 0.8, y: Math.sin(turn * 0.63) * 0.55 }
    eye = { x: approach(eye.x, wanted.x, passed, 0.25), y: approach(eye.y, wanted.y, passed, 0.25) }
    draw?.({ shine: glow.charge * glow.seen, rise: riseOf(glow), x: eye.x * REACH.x, y: eye.y * REACH.y })
    frame = isInView && !(isLightOn && glow.seen < 0.002) ? requestAnimationFrame(next) : 0
  }
  function start() {
    if (frame || !isInView) return
    last = performance.now()
    frame = requestAnimationFrame(next)
  }

  const sizes = new ResizeObserver(() => {
    const [width, height] = [canvas.clientWidth, canvas.clientHeight]
    // Two points for each pixel, also on a simple screen. Fine lines would flicker there when the view moves.
    const scale = Math.min(2, Math.sqrt(MOST_POINTS / Math.max(width * height, 1)))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    start()
  })
  const views = new IntersectionObserver(([entry]) => {
    isInView = entry?.isIntersecting ?? false
    start()
  })
  const room = canvas.closest("section") ?? canvas
  const controller = new AbortController()
  const listen = { signal: controller.signal, passive: true }
  function follow(event: Event) {
    if (!(event instanceof PointerEvent) || event.pointerType === "touch") return
    const { left, top, width, height } = room.getBoundingClientRect()
    pointer = {
      x: ((event.clientX - left) / width) * 2 - 1,
      y: ((event.clientY - top) / height) * 2 - 1,
    }
  }
  room.addEventListener("pointermove", follow, listen)
  room.addEventListener("pointerleave", () => (pointer = undefined), listen)
  canvas.addEventListener("webglcontextlost", onLost, listen)
  sizes.observe(canvas)
  views.observe(canvas)

  return {
    setLight(isOn) {
      isLightOn = isOn
      start()
    },
    stop() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      controller.abort()
    },
  }
}
