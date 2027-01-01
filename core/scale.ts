/** Round numbers for the lines of a chart, from 0 up to at least the largest value: 0, 500, 1,000, 1,500. */
export function roundTicks(max: number, parts = 4): readonly number[] {
  if (max <= 0) return [0, 1]
  const rough = max / parts
  const power = 10 ** Math.floor(Math.log10(rough))
  const step =
    [1, 2, 2.5, 5, 10].map((times) => times * power).find((size) => size >= rough - power * 1e-9) ?? rough
  // Counts have no halves, so small steps are whole numbers.
  const whole = Math.max(1, Math.ceil(step))
  const ticks = [0]
  while ((ticks.at(-1) ?? 0) < max) ticks.push(ticks.length * whole)
  return ticks
}

/** Which of many labels to show so that they never touch: the first one, and then every second, third and so on. */
export const labelEvery = (count: number, room: number): number => Math.max(1, Math.ceil(count / room))
