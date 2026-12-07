import { slugify } from "../slugify"

import type { ProofStatus } from "./status"

const PROBLEM_QUESTIONS = {
  "Isogenies": "How hard is it to find a suitable map between two elliptic curves?",
  "Unique Games": "How hard is it to distinguish an almost satisfiable collection of unique constraints from one with very few satisfiable constraints?",
  "Four colours": "Can every planar map be coloured with four colours so that regions sharing a border have different colours?",
  "Robbins": "Do the Robbins equations characterize Boolean algebra?",
  "Kepler": "Can any packing of identical spheres fill more space than a pyramid of stacked oranges?",
  "Knuth’s cycles": "Can the edges of Knuth’s directed grid be split into three cycles that each visit every vertex exactly once?",
  "Unit distance": "How many pairs among n points in the plane can be exactly one unit apart?",
  "HAWK": "How hard is it to recover a HAWK signing key?",
  "AES": "How much security remains when AES is reduced to seven rounds?",
  "Complex S⁶": "Does the six-dimensional sphere admit a complex structure?",
  "Navier–Stokes": "Can the velocity of a smooth three-dimensional fluid become unbounded in finite time?",
  "Riemann": "Does every nontrivial zero of the Riemann zeta function have real part one half?",
  "Exponential Time Hypothesis": "Can every 3-SAT instance be solved in subexponential time in the number of variables?",
  "Yang–Mills": "Can one construct four-dimensional quantum Yang–Mills — the continuum limit of the asymptotically free gauge theory — and prove it has a positive mass gap?",
  "VP vs VNP": "Does every polynomial family in VNP have polynomial-size arithmetic circuits?",
  "Matrix multiplication": "How few arithmetic operations suffice to multiply two large square matrices?",
  "Linear programming": "Can a linear program be solved in a number of arithmetic steps polynomial in its dimensions, independent of coefficient sizes?",
  "Factoring": "How does the time needed to find the prime factors of an integer grow with its size?",
  "Continuum hypothesis": "Is there a set larger than the counting numbers but smaller than the real numbers?",
  "Structured lattices": "How does the cost of solving structured lattice problems change as their dimension grows on a quantum computer?",
  "P vs NP": "If a proposed yes answer can be checked in polynomial time, can the answer also be found in polynomial time?",
  "Fermat": "Can aⁿ + bⁿ = cⁿ hold for positive whole numbers when n is greater than 2?",
} as const

/** A compact expression identifying each question; its status is shown separately. */
const PROBLEM_FORMULAS: Record<keyof typeof PROBLEM_QUESTIONS, string> = {
  "Isogenies": "E → E′",
  "Unique Games": "xᵢ − xⱼ ≡ c",
  "Four colours": "χ(G) ≤ 4",
  Robbins: "¬(¬(x ∨ y) ∨ ¬(x ∨ ¬y)) = x",
  Kepler: "δ₃ = π/√18",
  "Knuth’s cycles": "|V| = m³",
  "Unit distance": "‖x − y‖ = 1",
  HAWK: "Q = BᵀB",
  AES: "Eₖ(m)",
  "Complex S⁶": "S⁶ ⊂ ℝ⁷",
  "Navier–Stokes": "∇·u = 0",
  Riemann: "Re(ρ) = ½",
  "Exponential Time Hypothesis": "3-SAT ∈ 2ᵒ⁽ⁿ⁾ ?",
  "Yang–Mills": "Δ > 0",
  "VP vs VNP": "VP ≟ VNP",
  "Matrix multiplication": "ω ≟ 9/4",
  "Linear programming": "max cᵀx",
  Factoring: "N = pq",
  "Continuum hypothesis": "2^ℵ₀ = ℵ₁",
  "Structured lattices": "Λ = Bℤⁿ",
  "P vs NP": "P ≟ NP",
  Fermat: "aⁿ + bⁿ ≠ cⁿ",
}

interface ProblemResult {
  name: keyof typeof PROBLEM_QUESTIONS
  solvedYear?: number
  scope?: string
  source?: string
  result: string
  passage: string
  duration?: string
}

interface MathEvent {
  /** Heading anchor in the rendered post body. */
  id: string
  /** Phase header shown above this row (first row of a phase only). */
  phase?: string
  /** Short date label. */
  date: string
  title: string
  formula?: string
  year: number
  status: ProofStatus
  /** Entries in the problem matrix introduced or updated at this stop. */
  results?: readonly ProblemResult[]
}

function problemAnchor(section: string, problem: ProblemResult): string {
  return `problem-${section}-${slugify(problem.name)}`
}

export { PROBLEM_FORMULAS, PROBLEM_QUESTIONS, problemAnchor }
export type { MathEvent, ProblemResult }
