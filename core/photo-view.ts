/** A place on the screen, in pixels from the middle of the screen. */
export interface Point {
  readonly x: number
  readonly y: number
}

export interface Area {
  readonly width: number
  readonly height: number
}

/** Where the middle of the photo is, and how much it is enlarged. At 1 the whole photo fits on the screen. */
export interface View extends Point {
  readonly scale: number
}

export const wholePhoto: View = { x: 0, y: 0, scale: 1 }
export const LARGEST_SCALE = 4

const clamp = (value: number, limit: number): number => Math.min(Math.max(value, -limit), limit)

/** The largest size at which the whole photo fits on the screen. */
export function fitInside({ width, height }: Area, screen: Area): Area {
  const scale = Math.min(screen.width / width, screen.height / height)
  return { width: width * scale, height: height * scale }
}

/** Changes the size of the photo. The part of it that is at `point` stays there. */
export function enlarge(view: View, scale: number, point: Point): View {
  const next = Math.min(Math.max(scale, 1), LARGEST_SCALE)
  const change = next / view.scale
  return {
    x: point.x - (point.x - view.x) * change,
    y: point.y - (point.y - view.y) * change,
    scale: next,
  }
}

/** Moves a photo back that was moved too far. No empty space shows beside a photo that could fill it. */
export function keepOnScreen({ x, y, scale }: View, photo: Area, screen: Area): View {
  const { width, height } = fitInside(photo, screen)
  return {
    x: clamp(x, Math.max(width * scale - screen.width, 0) / 2),
    y: clamp(y, Math.max(height * scale - screen.height, 0) / 2),
    scale,
  }
}

export function isOnPhoto(point: Point, { x, y, scale }: View, photo: Area, screen: Area): boolean {
  const { width, height } = fitInside(photo, screen)
  return Math.abs(point.x - x) <= (width * scale) / 2 && Math.abs(point.y - y) <= (height * scale) / 2
}
