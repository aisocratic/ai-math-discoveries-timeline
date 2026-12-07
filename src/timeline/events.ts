/**
 * The timeline spine. Each stop points at a `#` heading in the post body by the
 * anchor the markdown renderer gives it (slugify(heading text)), so the rail
 * scroll-spies the article without the body knowing the rail exists. If a
 * heading is renamed in the editor, update its `id` here: a stop with no
 * matching heading is simply never reached.
 */

import type { MathEvent } from "./problem-catalog"

const MATH_EVENTS: readonly MathEvent[] = [
  { id: "how-to-read-this-timeline", phase: "Start here", date: "Four labels", title: "How to read this timeline", year: 1880, status: "context" },
  { id: "1880-to-1975-a-century-by-hand", phase: "Before the machines", date: "1880 to 1975", title: "A century by hand", year: 1975, status: "refereed" },
  {
    id: "1976-four-colours-and-a-proof-nobody-could-read",
    results: [
      { name: "Four colours", solvedYear: 1976, result: "Computer proof", passage: "In 1852 Francis Guthrie", duration: "124 years" },
    ],
    phase: "Machines that check",
    date: "1976",
    title: "Four Colour Theorem",
    year: 1976,
    status: "kernel",
  },
  {
    id: "1994-quantum-factoring",
    date: "1994",
    title: "Quantum Factoring",
    year: 1994,
    status: "refereed",
    results: [
      { name: "Factoring", scope: "Quantum", result: "Polynomial-time quantum algorithm", passage: "Peter Shor showed that" },
    ],
  },
  {
    id: "1996-a-theorem-prover-settles-the-robbins-conjecture",
    results: [
      { name: "Robbins", solvedYear: 1996, result: "Proved", passage: "Herbert Robbins had conjectured", duration: "63 years" },
    ],
    date: "1996",
    title: "Robbins Conjecture",
    year: 1996,
    status: "kernel",
  },
  {
    id: "1998-to-2023-kepler-lean-and-proofs-as-software",
    results: [
      { name: "Kepler", solvedYear: 1998, result: "Proof announced in 1998 and formalized in 2014", passage: "Johannes Kepler conjectured", duration: "387 years" },
    ],
    date: "1998 to 2023",
    title: "Kepler Conjecture",
    year: 2014,
    status: "kernel",
  },
  {
    id: "2022-the-sidh-isogeny-system",
    date: "2022",
    title: "The SIDH Isogeny System",
    year: 2022,
    status: "refereed",
    results: [
      { name: "Isogenies", scope: "SIDH", result: "SIDH broken; other isogeny problems remain", passage: "In 2022, Wouter Castryck" },
    ],
  },
  {
    id: "2023-to-2024-language-models-start-searching",
    phase: "Machines that search",
    date: "2023 to 2024",
    title: "FunSearch, AlphaProof, FrontierMath",
    year: 2024,
    status: "refereed",
  },
  { id: "2025-olympiad-gold-alphaevolve-and-a-retraction", date: "2025", title: "Olympiad gold, and a retraction", year: 2025, status: "disputed" },
  {
    id: "january-2026-the-first-autonomous-erds-solution",
    phase: "Machines that prove",
    date: "Jan 2026",
    title: "Erdős Problem 728",
    year: 2026,
    status: "kernel",
  },
  {
    id: "february-2026-knuths-open-problem",
    results: [
      { name: "Knuth’s cycles", scope: "Odd sizes", result: "Odd sizes solved", passage: "Donald Knuth had been working", duration: "Under a year" },
    ],
    date: "Feb 28, 2026",
    title: "Knuth’s Cycle",
    year: 2026,
    status: "refereed",
  },
  {
    id: "march-6-2026-knuths-cycle-for-even-sizes",
    date: "March 6, 2026",
    title: "Knuth’s Cycle for Even Sizes",
    year: 2026,
    status: "refereed",
    results: [
      { name: "Knuth’s cycles", solvedYear: 2026, result: "Odd and even cases covered", passage: "Knuth’s February construction covered", duration: "Under a year" },
    ],
  },
  { id: "april-2026-the-same-skill-pointed-at-software", date: "Apr 2026", title: "Mythos finds the zero-days", year: 2026, status: "context" },
  {
    id: "may-2026-an-80-year-old-conjecture-falls",
    results: [
      { name: "Unit distance", solvedYear: 2026, result: "Conjecture disproved", passage: "In 1946 Paul Erdős", duration: "80 years" },
    ],
    date: "May 20, 2026",
    title: "Erdős Unit Distance Conjecture",
    year: 2026,
    status: "refereed",
  },
  { id: "july-2026-a-swarm-breaks-out", date: "Jul 2026", title: "The Hugging Face swarm", year: 2026, status: "context" },
  {
    id: "july-28-2026-claude-breaks-a-signature-scheme",
    date: "Jul 28, 2026",
    title: "HAWK and reduced AES",
    year: 2026,
    status: "refereed",
    results: [
      { name: "HAWK", scope: "Weakened", result: "Key strength reduced", passage: "**HAWK** is a post-quantum" },
      { name: "AES", scope: "7 rounds", result: "Seven rounds only", passage: "**AES**, reduced" },
    ],
  },
  {
    id: "august-2026-ten-advances-two-thirds-of-the-zeros-a-six-sphere",
    date: "Aug 2026",
    title: "Zeta Zeros and the Six-Sphere",
    year: 2026,
    status: "kernel",
    results: [
      { name: "Complex S⁶", scope: "Claim", result: "Complex structure claimed", passage: "**August 23.**", duration: "79 years to claim" },
    ],
  },
  {
    id: "september-4-2026-fermats-last-theorem-in-lean",
    date: "Sep 4, 2026",
    title: "Fermat’s Last Theorem",
    year: 2026,
    status: "kernel",
    results: [
      { name: "Fermat", result: "Wiles’s 1994 proof formalized in Lean", passage: "[Claude formalized Fermat's Last Theorem](https://www.anthropic.com/research/", duration: "Proved in 1994" },
    ],
  },
  {
    id: "september-8-2026-ten-thousand-agents-and-navierstokes",
    results: [
      { name: "Navier–Stokes", solvedYear: 2026, scope: "Forced case", result: "Forced case proved", passage: "OpenAI [announced](https://openai.com/index/navier-stokes-solution/)", duration: "92 years to result" },
    ],
    date: "Sep 8, 2026",
    title: "Forced Navier–Stokes Blowup",
    year: 2026,
    status: "kernel",
  },
  {
    id: "september-29-2026-complex-structures-on-the-six-sphere",
    date: "September 29, 2026",
    title: "Complex Structures on the Six-Sphere",
    year: 2026,
    status: "refereed",
    results: [
      { name: "Complex S⁶", solvedYear: 2026, result: "Self-contained geometric proof published", passage: "Philip Engel published a self-contained", duration: "79 years" },
    ],
  },
  {
    id: "october-2026-722-manuscripts-and-the-end-of-eth",
    results: [
      { name: "Unique Games", solvedYear: 2026, result: "Proof released October 6", passage: "OpenAI’s October 6 release also included" },
      { name: "Riemann", scope: "Bound", result: "Partial bound proved", passage: "On October 6 OpenAI", duration: "167 years open" },
      { name: "Exponential Time Hypothesis", solvedYear: 2026, source: "https://mathcommunity.github.io/oai-math-revised/papers/The-Exponential-Time-Hypothesis-is-False-October-25-2026/", result: "Refuted October 26. Independent Lean build recorded October 29", passage: "**Complexity theory.** A", duration: "27 years" },
    ],
    date: "Oct 2026",
    title: "The Exponential Time Hypothesis and Other October Results",
    year: 2026,
    status: "claimed",
  },
  {
    id: "november-3-2026-an-upper-bound-for-matrix-multiplication",
    date: "November 3, 2026",
    title: "An Upper Bound for Matrix Multiplication",
    year: 2026,
    status: "refereed",
    results: [
      { name: "Matrix multiplication", scope: "Bound", result: "Upper bound independently derived", passage: "Baitian Li explained how" },
    ],
  },
  { id: "early-november-2026-ai-2027-starts-running-early", date: "Nov 5 to 10, 2026", title: "AI 2027 runs early", year: 2026, status: "context" },
  {
    id: "november-10-2026-yangmills-a-construction-not-the-theory",
    date: "Nov 10, 2026",
    title: "Yang–Mills, a Construction Not the Theory",
    year: 2026,
    status: "claimed",
    results: [
      { name: "Yang–Mills", scope: "Not the physical theory", result: "Axioms claimed; UV and RG unidentified; mass gap open", passage: "On October 26 OpenAI handed a claimed existence proof", duration: "Millennium problem since 2000" },
    ],
  },
  {
    id: "november-20-2026-the-riemann-hypothesis",
    results: [
      { name: "Riemann", solvedYear: 2026, result: "Formal proof released November 20", passage: "Bernhard Riemann's 1859 conjecture", duration: "167 years" },
    ],
    date: "Nov 20, 2026",
    title: "Riemann Hypothesis",
    year: 2026,
    status: "kernel",
  },
  {
    id: "november-20-2026-unforced-navierstokes-the-same-day",
    date: "Nov 20, 2026",
    title: "Unforced Navier–Stokes Blowup",
    year: 2026,
    status: "claimed",
    results: [
      { name: "Navier–Stokes", result: "Unforced case claimed", passage: "Second, [blowup for unforced", duration: "92 years to claim" },
    ],
  },
  {
    id: "november-21-2026-riemann-hypothesis-verification",
    date: "November 21, 2026",
    title: "Riemann Hypothesis Verification",
    year: 2026,
    status: "kernel",
    results: [
      { name: "Riemann", solvedYear: 2026, source: "https://leanprover-community.github.io/blog/posts/riemann-hypothesis/", result: "Independent proof checkers accepted the proof", passage: "The Lean FRO and Mathlib Initiative issued", duration: "167 years" },
    ],
  },
  {
    id: "november-23-and-24-2026-complexity-theorys-turn",
    results: [
      { name: "VP vs VNP", solvedYear: 2026, source: "https://github.com/anthropics/formal-math/tree/vp-vnp/vp-vnp", result: "VP ≠ VNP formalized over every field on November 23. Human review pending", passage: "**VP ≠ VNP, twice.**", duration: "47 years" },
      { name: "Matrix multiplication", scope: "Formal circuits", result: "ω = 9/4 formalized for division-free circuits. Broader manuscript under review", passage: "**The matrix multiplication exponent.**" },
      { name: "Linear programming", scope: "Rational inputs", result: "Rational-input algorithm formalized. Arbitrary real-input result under review", passage: "**Linear programming.**" },
    ],
    date: "Nov 23 to 24, 2026",
    title: "Algebraic Complexity and Optimization",
    year: 2026,
    status: "claimed",
  },
  {
    id: "november-25-2026-the-proof-shrinks-and-gravity-gets-a-preprint",
    results: [
      { name: "Factoring", result: "Runtime bound proved", passage: "**The new factoring papers are about rigour, not speed.**" },
    ],
    date: "Nov 25, 2026",
    title: "Shorter Riemann Proofs and Quantum Gravity",
    year: 2026,
    status: "claimed",
  },
  {
    id: "november-26-2026-a-chart-of-hypothetical-breakthroughs",
    date: "Nov 26, 2026",
    title: "Continuum Hypothesis",
    year: 2026,
    status: "context",
    results: [
      { name: "Continuum hypothesis", result: "Independent of ZFC", passage: "Laurence added the continuum hypothesis" },
    ],
  },
  {
    id: "november-29-2026-the-unique-games-conjecture",
    date: "November 29, 2026",
    title: "The Unique Games Conjecture",
    year: 2026,
    status: "refereed",
    results: [
      { name: "Unique Games", solvedYear: 2026, result: "Proof released October 6; expert exposition November 29", passage: "Dana Moshkovitz published an exposition", duration: "24 years" },
    ],
  },
  {
    id: "november-30-2026-what-would-p-np-mean",
    date: "Nov 30, 2026",
    title: "P versus NP",
    year: 2026,
    status: "context",
    results: [
      { name: "P vs NP", result: "Open", passage: "Can a school fit every exam", duration: "55 years open" },
    ],
  },
  {
    id: "november-30-2026-lattice-cryptography-and-quantum-computers",
    date: "Nov 30, 2026",
    title: "Lattice Cryptography and Quantum Computers",
    year: 2026,
    status: "claimed",
    results: [
      { name: "Structured lattices", scope: "Quantum", result: "Theoretical quantum speedup reported", passage: "The headline result is about how the cost" },
    ],
  },
  { id: "what-a-machine-checked-proof-is-worth", phase: "What it means", date: "Analysis", title: "What a machine-checked proof is worth", year: 2026, status: "context" },
  { id: "does-this-break-cryptography", date: "Analysis", title: "Does this break cryptography?", year: 2026, status: "context" },
  { id: "the-hacks-capability-without-a-referee", date: "Analysis", title: "The hacks", year: 2026, status: "context" },
  { id: "what-the-public-was-told", date: "Analysis", title: "What the public was told", year: 2026, status: "context" },
  { id: "what-mathematicians-say", date: "Analysis", title: "What mathematicians say", year: 2026, status: "context" },
  { id: "ai-2027-measured-against-the-proofs", date: "Analysis", title: "AI 2027, measured", year: 2026, status: "context" },
  { id: "2027-where-the-curve-points", date: "Projection", title: "2027: where the curve points", year: 2027, status: "context" },
  { id: "what-this-means-if-you-build-with-ai", date: "Takeaways", title: "If you build with AI", year: 2026, status: "context" },
]

export { MATH_EVENTS }
export { PROBLEM_FORMULAS, PROBLEM_QUESTIONS, problemAnchor } from "./problem-catalog"
export type { MathEvent, ProblemResult } from "./problem-catalog"
