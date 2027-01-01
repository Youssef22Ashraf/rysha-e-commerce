/**
 * Round numbers for the lines of a chart, up to at least the largest value: 0, 500, 1,000, 1,500. They go below zero
 * when something does.
 */
export function roundTicks(max: number, min = 0, parts = 4): readonly number[] {
  const [low, high] = [Math.min(0, min), Math.max(0, max)]
  if (low === high) return [0, 1]
  const rough = (high - low) / parts
  const power = 10 ** Math.floor(Math.log10(rough))
  const step =
    [1, 2, 2.5, 5, 10].map((times) => times * power).find((size) => size >= rough - power * 1e-9) ?? rough
  // Counts have no halves, so small steps are whole numbers.
  const whole = Math.max(1, Math.ceil(step))
  const first = Math.floor(low / whole)
  return Array.from({ length: Math.ceil(high / whole) - first + 1 }, (_, place) => (first + place) * whole)
}

/** Which of many labels to show so that they never touch: the first one, and then every second, third and so on. */
export const labelEvery = (count: number, room: number): number => Math.max(1, Math.ceil(count / room))
