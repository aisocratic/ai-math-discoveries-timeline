/**
 * How far each claim on the timeline has been checked. The whole article turns
 * on this distinction, so the rail, the ledger and the figures all colour by it.
 */

type ProofStatus = "kernel" | "refereed" | "claimed" | "disputed" | "context"

interface StatusStyle {
  label: string
  /** What the label means, in a few words. */
  gloss: string
  hex: string
}

const STATUS: Record<ProofStatus, StatusStyle> = {
  kernel: { label: "Machine-checked", gloss: "accepted by a proof assistant's kernel", hex: "#10b981" },
  refereed: { label: "Expert-checked", gloss: "refereed or verified by named mathematicians", hex: "#0ea5e9" },
  claimed: { label: "Claimed", gloss: "public, not yet independently checked", hex: "#f59e0b" },
  disputed: { label: "Disputed", gloss: "overstated, corrected or contested", hex: "#f43f5e" },
  context: { label: "Context", gloss: "forecasts, incidents and reactions", hex: "#94a3b8" },
}

/** The statuses the ledger counts, in the order it lists them. */
const TALLIED: readonly ProofStatus[] = ["kernel", "refereed", "claimed", "disputed"]

export { STATUS, TALLIED }
export type { ProofStatus }
