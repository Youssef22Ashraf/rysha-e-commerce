/** With so few finished pieces on the shelf it is time to make new ones. */
export const RUNNING_OUT = 1

/** Null means that a size is made for each order, so it never runs out. */
export const isRunningOut = ({ active, available }: { active: boolean; available: number | null }): boolean =>
  active && available !== null && available <= RUNNING_OUT
