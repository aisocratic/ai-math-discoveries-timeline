/** Numbers behind the article's figures. Each is sourced in the post body. */

/** Imaginary parts of the first nine nontrivial zeros of the zeta function. */
const ZETA_ZEROS: readonly number[] = [14.135, 21.022, 25.011, 30.425, 32.935, 37.586, 40.919, 43.327, 48.005]

interface ProofSize {
  name: string
  when: string
  lines: number
}

const PROOF_SIZES: readonly ProofSize[] = [
  { name: "Fermat's Last Theorem", when: "Claude, Aug 2026", lines: 13_400_000 },
  { name: "Riemann hypothesis, as released", when: "Alpöge + Claude, Nov 20, 2026", lines: 17_400_000 },
  { name: "Navier–Stokes, forced", when: "OpenAI, Sep 2026", lines: 640_000 },
  { name: "Navier–Stokes, unforced", when: "Alpöge + Buckmaster, Nov 20, 2026", lines: 600_000 },
  { name: "Riemann hypothesis, readable rewrite", when: "Sernau et al., Nov 25, 2026", lines: 300_000 },
  { name: "Riemann hypothesis, compact rewrite", when: "Sernau et al., Nov 25, 2026", lines: 76_000 },
]

interface ScorePoint {
  /** Model release date, as a fraction of a year: 2026.5 is July 2026. */
  when: number
  score: number
  model: string
}

/**
 * FrontierMath record scores from Epoch AI's benchmark data, on the corrected
 * v2 problem set (older models were re-run on it in mid-2026).
 */
const FRONTIER_TIERS_1_3: readonly ScorePoint[] = [
  { when: 2025.6, score: 55.4, model: "GPT-5" },
  { when: 2025.95, score: 74, model: "GPT-5.2 Pro" },
  { when: 2026.18, score: 82.5, model: "GPT-5.4 Pro" },
  { when: 2026.29, score: 87.7, model: "GPT-5.5 Pro" },
  { when: 2026.52, score: 89.1, model: "GPT-5.6 Sol" },
  { when: 2026.67, score: 93.7, model: "GPT-6 Astra" },
  { when: 2026.86, score: 95.1, model: "Claude Fable 5.2" },
]

const FRONTIER_TIER_4: readonly ScorePoint[] = [
  { when: 2025.6, score: 22, model: "GPT-5" },
  { when: 2025.95, score: 46, model: "GPT-5.2 Pro" },
  { when: 2026.18, score: 58.5, model: "GPT-5.4 Pro" },
  { when: 2026.29, score: 78, model: "GPT-5.5 Pro" },
  { when: 2026.44, score: 90.2, model: "Claude Fable 5" },
  { when: 2026.67, score: 97.6, model: "GPT-6 Astra" },
  { when: 2026.74, score: 100, model: "GPT-6.1 Sol" },
]

/**
 * Cumulative open problems in mathematics solved since 1880, read off the
 * animated chart by @MeanHash (x.com/MeanHash/status/2126442118940155936):
 * named problems marked solved on Wikipedia's lists or in prize citations, plus
 * Erdős problems marked solved on erdosproblems.com. 2026 runs to November 26.
 */
const SOLVED_SINCE_1880 = [
  { year: 1880, solved: 0 },
  { year: 1920, solved: 6 },
  { year: 1967, solved: 20 },
  { year: 1982, solved: 33 },
  { year: 1994, solved: 51 },
  { year: 2003, solved: 64 },
  { year: 2009, solved: 77 },
  { year: 2016, solved: 93 },
  { year: 2022, solved: 114 },
  { year: 2024, solved: 119 },
  { year: 2025, solved: 184 },
  { year: 2026, solved: 333 },
] as const

export { FRONTIER_TIER_4, FRONTIER_TIERS_1_3, PROOF_SIZES, SOLVED_SINCE_1880, ZETA_ZEROS }
export type { ProofSize, ScorePoint }
