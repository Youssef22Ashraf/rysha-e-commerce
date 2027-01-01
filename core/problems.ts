/** Everything that can stop a change in the dashboard. Each one has a sentence in both languages. */
export const problems = [
  "signed-out",
  "ask-again",
  "forbidden",
  "invalid",
  "unexpected",
  "too-busy",
  "changed-meanwhile",
  "already-saved",
  "not-found",
  "last-owner",
  "not-yourself",
  "email-taken",
  "link-invalid",
  "password-short",
  "password-leaked",
  "no-price",
  "not-enough-stock",
  "step-not-possible",
  "payment-too-high",
  "refund-too-high",
  "reference-used",
  "name-taken",
  "size-taken",
] as const

export type Problem = (typeof problems)[number]

export type Result<Answer> =
  | { readonly ok: true; readonly answer: Answer }
  | {
      readonly ok: false
      readonly problem: Problem
      /** The fields that are wrong, such as lines.0.quantity. */
      readonly fields?: readonly string[]
      /** Leads to the line in the log of the server. */
      readonly reference?: string
    }

/** Stops a change for a reason that the person can understand. Everything done so far goes back. */
export class Refusal extends Error {
  readonly problem: Problem
  constructor(problem: Problem) {
    super(problem)
    this.problem = problem
  }
}
