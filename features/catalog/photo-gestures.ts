import {
  enlarge,
  fitInside,
  isOnPhoto,
  keepOnScreen,
  wholePhoto,
  type Area,
  type Point,
  type View,
} from "@/core/photo-view"

const CLOSE_UP = 2.5
/** How far one press of an arrow key moves the photo, in pixels. */
const STEP = 80
/** A finger that moves less than this is only a tap. */
const TAP_DISTANCE = 8
const DOUBLE_TAP_MS = 350
/** A photo that was pulled this far, up or down, is closed. */
const CLOSING_DISTANCE = 100

const arrows: Partial<Record<string, Point>> = {
  ArrowLeft: { x: STEP, y: 0 },
  ArrowRight: { x: -STEP, y: 0 },
  ArrowUp: { x: 0, y: STEP },
  ArrowDown: { x: 0, y: -STEP },
}
const zoomKeys: Partial<Record<string, number>> = { "+": 1.5, "=": 1.5, "-": 1 / 1.5 }

const middleOf = ([a, b = a]: Point[]): Point =>
  a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : { x: 0, y: 0 }
const distanceOf = ([a, b]: Point[]): number => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 1)

interface Options {
  /** Any size with the shape of the photo. */
  photo: Area
  /** Where the photo was on the page. It grows from there. */
  from: DOMRect
  onChange: (isEnlarged: boolean) => void
  onClose: () => void
}

/**
 * Lets a visitor enlarge and move a photo with fingers, a mouse, a wheel or keys. `image` fills `stage` and shows
 * the whole photo.
 */
export function followGestures(
  stage: HTMLElement,
  image: HTMLElement,
  { photo, from, onChange, onClose }: Options,
) {
  const listening = new AbortController()
  const { signal } = listening
  const fingers = new Map<number, Point>()
  let view = wholePhoto
  let start: Point = wholePhoto
  let hasMoved = false
  let speed: Point = wholePhoto
  let lastMove = 0
  // A double click on the page opens the photo, and its second half is no tap on the photo.
  let lastTap = performance.now()

  const screen = (): Area => ({ width: stage.clientWidth, height: stage.clientHeight })

  function pointAt(x: number, y: number): Point {
    const { left, top, width, height } = stage.getBoundingClientRect()
    return { x: x - left - width / 2, y: y - top - height / 2 }
  }
  const pointOf = ({ clientX, clientY }: MouseEvent): Point => pointAt(clientX, clientY)

  function draw({ x, y, scale }: View, milliseconds: number) {
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
    image.style.transition = `transform ${isCalm ? 0 : milliseconds}ms cubic-bezier(0.2, 0.7, 0.2, 1)`
    image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  }

  /** A photo that is hardly larger counts as whole. Wheels and fingers rarely stop at exactly 1. */
  const isEnlarged = () => view.scale > 1.1

  function show(next: View, milliseconds = 0) {
    view = keepOnScreen(next, photo, screen())
    draw(view, milliseconds)
    onChange(isEnlarged())
  }

  const toggle = (point: Point = wholePhoto) =>
    show(isEnlarged() ? wholePhoto : enlarge(view, CLOSE_UP, point), 300)

  /** Takes hold of an enlarged photo where it is now, also when it is still gliding. */
  function grab() {
    if (!isEnlarged()) return
    const { a: scale, e: x, f: y } = new DOMMatrix(getComputedStyle(image).transform)
    show({ x, y, scale })
  }

  function tap(point: Point, time: number) {
    // The second half of a double tap. The first half has already enlarged the photo.
    if (time - lastTap < DOUBLE_TAP_MS) return
    lastTap = time
    if (isOnPhoto(point, view, photo, screen())) toggle(point)
    else onClose()
  }

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0) return
      stage.setPointerCapture(event.pointerId)
      fingers.set(event.pointerId, pointOf(event))
      // A finger that lands on a gliding photo stops it, and is no tap.
      const isGliding = image.getAnimations().length > 0 && event.timeStamp - lastTap > DOUBLE_TAP_MS
      hasMoved = fingers.size > 1 || isGliding
      if (hasMoved) grab()
      start = pointOf(event)
      speed = wholePhoto
    },
    { signal },
  )

  stage.addEventListener(
    "pointermove",
    (event) => {
      const previous = fingers.get(event.pointerId)
      if (!previous) return
      const point = pointOf(event)
      if (!hasMoved) {
        if (Math.hypot(point.x - start.x, point.y - start.y) < TAP_DISTANCE) return
        hasMoved = true
        grab()
      }

      const before = [...fingers.values()]
      fingers.set(event.pointerId, point)
      const after = [...fingers.values()]
      if (!isEnlarged() && fingers.size === 1) {
        // The whole photo has nowhere to go. A finger can pull it away to close it.
        if (event.pointerType === "touch") draw({ ...view, y: point.y - start.y }, 0)
        return
      }

      const middle = middleOf(before)
      const move = { x: middleOf(after).x - middle.x, y: middleOf(after).y - middle.y }
      const enlarged = enlarge(view, (view.scale * distanceOf(after)) / distanceOf(before), middle)
      show({ ...enlarged, x: enlarged.x + move.x, y: enlarged.y + move.y })

      const time = Math.max(event.timeStamp - lastMove, 1)
      speed = { x: move.x / time, y: move.y / time }
      lastMove = event.timeStamp
    },
    { signal },
  )

  function handleRelease(event: PointerEvent) {
    if (!fingers.delete(event.pointerId)) return
    const [other] = fingers.values()
    if (other) {
      start = other
      speed = wholePhoto
      return
    }
    const point = pointOf(event)
    if (event.type === "pointercancel") show(view, 200)
    else if (!hasMoved) tap(point, event.timeStamp)
    else if (isEnlarged()) {
      // The photo glides on, unless the finger had stopped before it was lifted.
      const glide = event.timeStamp - lastMove < 50 ? 200 : 0
      show({ ...view, x: view.x + speed.x * glide, y: view.y + speed.y * glide }, 500)
    } else if (event.pointerType === "touch" && Math.abs(point.y - start.y) > CLOSING_DISTANCE) onClose()
    else show(wholePhoto, 200)
  }
  stage.addEventListener("pointerup", handleRelease, { signal })
  stage.addEventListener("pointercancel", handleRelease, { signal })

  // The browser sends a click after a tap. When the tap closed the photo, the click would land on the page behind it.
  stage.addEventListener(
    "touchend",
    (event) => {
      if (event.cancelable) event.preventDefault()
    },
    { signal },
  )

  stage.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault()
      // A trackpad reports two fingers that move apart as a wheel with Ctrl, in many small steps.
      const isNotch = Math.abs(event.deltaY) >= 50
      const change = 2 ** (-event.deltaY / (event.ctrlKey && !isNotch ? 60 : 300))
      show(enlarge(view, view.scale * change, pointOf(event)), isNotch ? 150 : 0)
    },
    { signal, passive: false },
  )

  window.addEventListener(
    "keydown",
    (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const move = arrows[event.key]
      const change = zoomKeys[event.key]
      if (move) show({ ...view, x: view.x + move.x, y: view.y + move.y }, 150)
      if (change) show(enlarge(view, view.scale * change, wholePhoto), 150)
    },
    { signal },
  )

  window.addEventListener("resize", () => show(view), { signal })

  // The photo on the page fills its place, so a part of it can be cut off there.
  const { width, height } = fitInside(photo, screen())
  const middle = pointAt(from.x + from.width / 2, from.y + from.height / 2)
  draw({ ...middle, scale: Math.max(from.width / width, from.height / height) }, 0)
  void image.offsetWidth
  draw(view, 350)

  return { toggle: () => toggle(), stop: () => listening.abort() }
}
