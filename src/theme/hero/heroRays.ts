import { spacing } from "./heroGrid"

// Rays cutting through the hero's symbol grid, shaped like the logo's ray: narrow at the top, widening to the bottom.
// An ambient ray starts at a random place, draws itself from the top edge down, drifts sideways while it holds, then
// dissolves into random symbols. A press draws a shot like a bow: a short segment at the point that grows and brightens
// while the button is held. Release fires it: it stretches out to both edges, faster the fuller the draw, then holds and
// dissolves. The pointer draws a short ray of the same lean, which simply fades when it stops.

/** Run per unit of drop: the ray's lines satisfy x + SLOPE * y = constant (a wide "/" lean). */
export const SLOPE = 1

export type Ray = {
  start: number
  /** x + SLOPE * y along the ray's center line when it starts. */
  front: number
  /** Sideways drift of the center line, in CSS pixels per millisecond. */
  drift: number
  /** Half-width at the bottom edge (horizontal, in CSS pixels); the top is a point. */
  width: number
  /** Where the ray starts drawing from: the top edge, or the point that launched it. */
  originY: number
  clicked: boolean
  height: number
  shoot: number
  hold: number
  dissolve: number
  duration: number
  /** When the ray went: its start for an ambient ray; for a shot, when it was released (null while it is drawn). */
  fired: number | null
  /** How far a shot was drawn when it fired, 0..1. */
  charge: number
}

export type RayState = { front: number; topY: number; headY: number; envelope: number; dissolving: boolean }

const TOP = -40

/** A ray at a random place, drawn from the top edge; or, given a point, a shot drawn there like a bow. */
export function createRay(start: number, width: number, height: number, from?: { x: number; y: number }): Ray {
  // A center line that crosses the middle band of the hero, so most of the ray is in view.
  const front = from ? from.x + SLOPE * from.y : width * (.2 + Math.random() * .7) + SLOPE * height * (.3 + Math.random() * .3)
  const shoot = 1000 + Math.random() * 400
  const hold = 1400 + Math.random() * 800
  const dissolve = 900 + Math.random() * 300
  const drift = (Math.random() < .5 ? -1 : 1) * (.03 + Math.random() * .03)
  return {
    start, front, drift, height, shoot, hold, dissolve,
    width: 120 + Math.random() * 50,
    originY: from?.y ?? TOP,
    clicked: Boolean(from),
    // A shot is drawn until it is released; an ambient ray goes at once.
    fired: from ? null : start,
    charge: 0,
    duration: from ? Infinity : shoot + hold + dissolve,
  }
}

/** How long a full draw takes, in milliseconds: holding longer adds nothing. */
export const DRAW_TIME = 700
/** A shot held longer than this fires anyway. */
export const MAX_DRAW = 4000

const easeOut = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3

/** How far a held shot is drawn, 0..1. */
const drawn = (ray: Ray, now: number) => easeOut((now - ray.start) / DRAW_TIME)

/** Release a drawn shot: it fires now. The fuller the draw, the faster it stretches to the edges (420ms barely drawn,
    120ms fully). From there it holds and dissolves as an ambient ray does. */
export function releaseRay(ray: Ray, now: number) {
  if (ray.fired !== null) return
  ray.charge = drawn(ray, now)
  ray.fired = now
  ray.shoot = 420 - 300 * ray.charge
  ray.duration = now - ray.start + ray.shoot + ray.hold + ray.dissolve
}

/** Where the ray is now (its center line, the span drawn so far) and how strong; false once it is over. */
export function rayFrame(ray: Ray, now: number, state: RayState) {
  const t = Math.max(0, now - ray.start)
  if (t >= ray.duration) return false
  const bottom = ray.height + 40
  // Drawing the bow: a short segment at the point, longer and brighter the longer the button is held.
  if (ray.fired === null) {
    const c = drawn(ray, now)
    const reach = spacing * (1 + 3 * c)
    state.topY = Math.max(TOP, ray.originY - reach)
    state.headY = Math.min(bottom, ray.originY + reach)
    state.front = ray.front
    state.dissolving = false
    state.envelope = .35 + .65 * c
    return true
  }
  // Fired (or ambient): stretch from the drawn segment (or the top edge) to both edges, hold, then dissolve.
  const since = now - ray.fired
  const reach = ray.clicked ? spacing * (1 + 3 * ray.charge) : 0
  const topStart = Math.max(TOP, ray.originY - reach)
  const bottomStart = Math.min(bottom, ray.originY + reach)
  const grown = easeOut(since / ray.shoot)
  state.topY = topStart + (TOP - topStart) * grown
  state.headY = bottomStart + (bottom - bottomStart) * grown
  state.front = ray.front + ray.drift * since
  state.dissolving = since > ray.shoot + ray.hold
  const fadeIn = ray.clicked ? 1 : Math.min(1, since / 160)
  state.envelope = state.dissolving ? 1 - (since - ray.shoot - ray.hold) / ray.dissolve : fadeIn
  return true
}

/** Half-width of the lit band at height y: zero outside what has been drawn; otherwise the logo ray's taper, a point
    at the top edge widening to the full width at the bottom. */
export function rayHalfWidth(ray: Ray, state: RayState, y: number) {
  if (y > state.headY || y < state.topY) return 0
  const span = ray.height + 40 - TOP
  return 3 + (ray.width - 3) * Math.min(1, Math.max(0, (y - TOP) / span))
}

/** The pointer's ray: through the pointer, REACH above and below it, shaped like the logo's ray (a point at the top,
    widening to POINTER_WIDTH at the bottom). dy is a row's height relative to the pointer. */
export const POINTER_REACH = 140
export const POINTER_WIDTH = 70
export function pointerHalfWidth(dy: number) {
  if (Math.abs(dy) >= POINTER_REACH) return 0
  return 3 + (POINTER_WIDTH - 3) * ((dy + POINTER_REACH) / (2 * POINTER_REACH))
}
