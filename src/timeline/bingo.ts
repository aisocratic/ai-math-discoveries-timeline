import { slugify } from "../slugify"

import { MATH_EVENTS, PROBLEM_FORMULAS, PROBLEM_QUESTIONS } from "./events"

const SOURCE = "https://x.com/alexmichael/status/2126316897176367583"
const CHART_SECTION = "november-26-2026-a-chart-of-hypothetical-breakthroughs"

const EXTRA = {
  "Elliptic curves": ["y² = x³ + 7", "Given two related points on an elliptic curve, how hard is it to recover the scalar relating them?"],
  "SHA-256": ["H⁻¹(y)", "How hard is it to find an input that gives a particular SHA-256 digest?"],
  "Code-based": ["mG + e", "Can a message be recovered efficiently from a noisy codeword without the private decoding information?"],
  "SHA-3": ["f[1600]", "How resistant is the SHA-3 hash function to collisions and preimage attacks?"],
  "ChaCha20": ["x ≪ 16", "Can the ChaCha20 keystream be distinguished from random data without its secret key?"],
  "Pairings": ["e(P, Q)", "Do the mathematical assumptions used by pairing-based cryptographic protocols hold?"],
  "Hodge": ["Hᵖ˒ᵖ", "Which rational cohomology classes on a smooth complex projective variety come from algebraic cycles?"],
  "Birch & Swinnerton-Dyer": ["L(E, 1)", "Does the order of vanishing of an elliptic curve’s L-function at 1 equal the rank of its rational points?"],
  "Collatz": ["3n + 1", "Does repeatedly halving even numbers and applying 3n + 1 to odd numbers eventually take every positive integer to 1?"],
  "Goldbach": ["2n = p + q", "Is every even integer greater than two the sum of two primes?"],
  "Twin primes": ["p, p + 2", "Are there infinitely many pairs of primes that differ by two?"],
} as const

type Topic = keyof typeof EXTRA | keyof typeof PROBLEM_QUESTIONS
interface BingoTier { label: string; color: string; topics: readonly Topic[] }

const TIERS: readonly BingoTier[] = [
  { label: "We’re fucked", color: "bg-rose-300", topics: ["Factoring", "Elliptic curves", "P vs NP", "SHA-256", "AES"] },
  { label: "Quantum fix is broken", color: "bg-orange-300", topics: ["Structured lattices", "Code-based", "SHA-3", "ChaCha20"] },
  { label: "Locks nobody uses", color: "bg-yellow-200", topics: ["Pairings", "Isogenies", "HAWK"] },
  { label: "Rewrite the textbooks", color: "bg-green-300", topics: ["Exponential Time Hypothesis", "Matrix multiplication", "Linear programming", "Unique Games"] },
  { label: "One guy gets $1M", color: "bg-sky-300", topics: ["Riemann", "Navier–Stokes", "Yang–Mills", "Hodge", "Birch & Swinnerton-Dyer"] },
  { label: "Numberphile uploads a video", color: "bg-violet-300", topics: ["VP vs VNP", "Collatz", "Goldbach", "Twin primes"] },

]

const OTHER_PROBLEMS = ["Four colours", "Robbins", "Kepler", "Knuth’s cycles", "Unit distance", "Complex S⁶"] as const

function isExtra(topic: string): topic is keyof typeof EXTRA {
  return Object.hasOwn(EXTRA, topic)
}

function describe(topic: Topic) {
  if (isExtra(topic)) {
    const [formula, question] = EXTRA[topic]
    return { formula, question }
  }
  return { formula: PROBLEM_FORMULAS[topic], question: PROBLEM_QUESTIONS[topic] }
}

const STOPS = MATH_EVENTS.flatMap((event, index) => (event.results ?? []).map((problem) => ({ section: event.id, date: event.date, index, problem })))
function topicId(name: string) { return `bingo-${slugify(name)}` }

const AUDIT: Record<keyof typeof EXTRA, string> = {
  "Hodge": "Open in general. An October 2026 manuscript addresses CM abelian varieties.",
  "Birch & Swinnerton-Dyer": "Open in general. An October 2026 manuscript treats elliptic curves with low Selmer corank.",
  "Collatz": "Open. Tao’s 2019 theorem controls almost all starting values. The conjecture requires every positive integer to reach 1.",
  "Goldbach": "Open for two primes. Helfgott proved the three-prime theorem for odd integers greater than five in 2013.",
  "Twin primes": "Open. Bounded prime gaps occur infinitely often. The specific gap of two remains unresolved.",
  "Elliptic curves": "Shor’s quantum algorithm solves discrete logarithms on a sufficiently large quantum computer. No practical break of standard curves documented here.",
  "SHA-256": "No practical preimage break documented for full SHA-256.",
  "Code-based": "Security depends on the code and parameters. No general practical decoding breakthrough documented here.",
  "SHA-3": "No practical collision or preimage break documented for full SHA-3.",
  "ChaCha20": "No practical break of the full 20-round cipher documented here.",
  "Pairings": "Security depends on the curve and group. No practical break covering the whole family documented here.",
}
function baselineStatus(topic: string, hasMilestone: boolean) {
  if (hasMilestone) {
    return "No milestone reached yet"
  }
  return isExtra(topic) ? AUDIT[topic] : "No recorded result"
}

export { baselineStatus, CHART_SECTION, EXTRA, SOURCE, STOPS, TIERS, OTHER_PROBLEMS, describe, topicId }
export type { Topic }
