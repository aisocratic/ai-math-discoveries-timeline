/**
 * The standard card each discovery gets in the article.
 *
 * One entry per result on the timeline, keyed by the stop it belongs to and the
 * problem's name (events.ts). A problem's main stop gets a full card: a short
 * film and the same four answers every time (why it is hard, what it means, how
 * it was done, what changes). A later stop that only moves the same problem
 * forward gets a one-line update. Every statement here restates the post body,
 * which carries the sources; change the two together.
 */

import { MATH_EVENTS, problemAnchor } from "./events"
import type { MathEvent, ProblemResult } from "./events"
import type { ProofStatus } from "./status"

type FilmName =
  | "aes" | "eth" | "factoring" | "fermat" | "four-colours" | "hawk" | "isogeny" | "kepler" | "knuth" | "lattices"
  | "linear-programming" | "matrix-mult" | "navier-stokes" | "p-vs-np" | "riemann" | "robbins" | "six-sphere"
  | "unique-games" | "unit-distance" | "vp-vnp" | "yang-mills"

/** Which wording the four headings take: a past result, a new one, a partial one or an open question. */
type Era = "before" | "solved" | "partial" | "open"

interface Reaction {
  who: string
  text: string
  href?: string
}

interface FullCard {
  kind: "full"
  title: string
  film: FilmName
  era: Era
  hard: string
  means: string
  how: string
  changes: string
  /** When the result's standing differs from its stop's. */
  status?: ProofStatus
  reaction?: Reaction
}

interface UpdateCard {
  kind: "update"
  title: string
  note: string
  status?: ProofStatus
}

type Card = FullCard | UpdateCard

const HEADINGS: Record<Era, readonly [string, string, string, string]> = {
  before: ["Why it was hard", "What it means", "How it was done", "What changed"],
  solved: ["Why it is hard", "What it means", "How it got solved", "What changes"],
  partial: ["Why it is hard", "What it means", "How it was done", "What changes"],
  open: ["Why it is hard", "What it means", "Where it stands", "What would change"],
}

/** Stop id, then problem name. */
const CARDS: Record<string, Record<string, Card>> = {
  "1976-four-colours-and-a-proof-nobody-could-read": {
    "Four colours": {
      kind: "full", title: "The Four Colour Theorem", film: "four-colours", era: "before",
      hard: "Maps come in endlessly many shapes, so nobody can try them all. An argument had to cover every possible map at once.",
      means: "Four colours are always enough to colour a flat map so that no two neighbours match. Three are not.",
      how: "Appel and Haken reduced the question to a finite list of configurations and had a computer check each one. No person could repeat the check by hand.",
      changes: "The first major theorem to rest on a computation. Its correctness was settled in Coq almost thirty years later. Whether it explains anything never was.",
    },
  },
  "1994-quantum-factoring": {
    Factoring: {
      kind: "full", title: "Shor’s Factoring Algorithm", film: "factoring", era: "before",
      hard: "Multiplying two primes takes a moment. Undoing it means searching, and the search gets sharply longer with every digit added.",
      means: "A sufficiently capable quantum computer could factor integers in polynomial time.",
      how: "Peter Shor turned factoring into finding the length of a repeating pattern, which is a job quantum computers are suited to.",
      changes: "It settled a question about algorithms, on paper. It does not show anyone recovering the factors of a real cryptographic key, so the square stays open.",
    },
  },
  "1996-a-theorem-prover-settles-the-robbins-conjecture": {
    Robbins: {
      kind: "full", title: "The Robbins Conjecture", film: "robbins", era: "before",
      hard: "It is pure symbol-pushing: find a chain of rewrites from one short equation to the laws of Boolean algebra. Tarski and others looked and did not find it.",
      means: "A certain short set of equations is enough to define Boolean algebra, the logic of AND, OR and NOT.",
      how: "William McCune’s EQP prover searched for about eight days on a single workstation and found a proof. A second program checked it.",
      changes: "A program found a proof on its own, not just checked cases people had set up. It worked because the search space was rigid, and almost nowhere else for 25 years.",
    },
  },
  "1998-to-2023-kepler-lean-and-proofs-as-software": {
    Kepler: {
      kind: "full", title: "The Kepler Conjecture", film: "kepler", era: "before",
      hard: "Spheres can be arranged in endlessly many ways, irregular ones included. Ruling them all out took computer calculations that referees could not fully certify.",
      means: "The grocer’s pyramid is the densest way to stack spheres. It fills π/√18 of space, about 74%.",
      how: "Thomas Hales announced a proof in 1998. When the referees could not certify all of it, his Flyspeck project checked it line by line in HOL Light and Isabelle, finishing in 2014.",
      changes: "Proof checking became software. By the end of 2023 a new theorem could be machine-checked within weeks of being proved.",
    },
  },
  "2022-the-sidh-isogeny-system": {
    Isogenies: {
      kind: "full", title: "The Break of SIDH", film: "isogeny", era: "before",
      hard: "An isogeny is a map between two elliptic curves. Given only the two curves, finding the map means searching an enormous graph.",
      means: "SIDH, the key exchange behind SIKE, built its security on that search being out of reach.",
      how: "Wouter Castryck and Thomas Decru used the extra points the protocol publishes alongside each curve to rebuild the secret map.",
      changes: "SIDH is broken. Systems based on other isogeny problems are left intact, so the wider isogenies square stays open.",
    },
  },
  "february-2026-knuths-open-problem": {
    "Knuth’s cycles": {
      kind: "full", title: "Knuth’s Three Cycles", film: "knuth", era: "solved",
      hard: "Each of the m³ points has three arrows out. Every arrow must go to one of three tours, each tour must visit every point exactly once, and the rule has to work for every size.",
      means: "For every odd m, the arcs of Knuth’s grid split into three directed Hamiltonian cycles.",
      how: "Filip Stappers coached Claude Opus 4.6. On the 31st exploration, about an hour in, it produced the construction. Knuth wrote the proof himself and Kim Morrison formalized it in Lean.",
      changes: "The cleanest example of the pattern at its best: the machine proposes, and a person who understands the problem proves and explains.",
      reaction: { who: "Donald Knuth", text: "Opened his note with the words “Shock! Shock!”", href: "https://www-cs-faculty.stanford.edu/~knuth/papers/claude-cycles.pdf" },
    },
  },
  "march-6-2026-knuths-cycle-for-even-sizes": {
    "Knuth’s cycles": {
      kind: "update", title: "Knuth’s Three Cycles",
      note: "The even sizes fall into place: explicit small examples, and a proof for every even size of eight or more. The decomposition now covers odd and even.",
    },
  },
  "may-2026-an-80-year-old-conjecture-falls": {
    "Unit distance": {
      kind: "full", title: "The Unit Distance Conjecture", film: "unit-distance", era: "solved",
      hard: "Counting pairs sounds easy. For 80 years nobody found an arrangement that clearly beats a square grid, and nobody could prove that none exists.",
      means: "Erdős was wrong: there are point sets with more than n to the power 1.014 unit distances, a polynomial factor above the grid.",
      how: "An internal OpenAI model found the point sets. The same day nine mathematicians posted a short human-verified version, and Will Sawin made the gain explicit.",
      changes: "The first result that would have been front-page mathematics with no AI in the story. A PNAS paper later reproduced it eight times with a public model.",
      reaction: { who: "Thomas Bloom", text: "The sceptic of October 2025 was now a co-author of the human-verified proof.", href: "https://arxiv.org/abs/2605.20695" },
    },
  },
  "july-28-2026-claude-breaks-a-signature-scheme": {
    HAWK: {
      kind: "full", title: "HAWK Key Recovery", film: "hawk", era: "partial",
      hard: "A HAWK key hides a short basis of a lattice. Recovering it means finding very short vectors in hundreds of dimensions, a problem believed hard even for quantum computers.",
      means: "For the smallest parameter set, the expected cost of key recovery falls from 2⁶⁴ to 2³⁸. The published code recovers a key in under four hours on one server.",
      how: "Claude Mythos Preview found a symmetry in the lattice that cuts the effective key strength in half. One researcher, one week, about 60 hours and $100,000 of model usage.",
      changes: "The HAWK team withdrew the scheme from NIST’s process the next day. Nothing in use today is affected, and the attack does not carry over to Falcon.",
      reaction: { who: "Matthew Green", text: "HAWK was a proposal, not a deployed or adopted algorithm.", href: "https://blog.cryptographyengineering.com/2026/07/29/some-notes-about-anthropics-new-results/" },
    },
    AES: {
      kind: "full", title: "Seven-Round AES", film: "aes", era: "partial",
      hard: "AES scrambles data in ten rounds, and each round makes the scrambling harder to see through. Attacks are tested on versions with rounds removed.",
      means: "With three rounds removed, the attack is 200 to 800 times faster than the previous best. It still needs about 2¹⁰⁵ chosen plaintexts.",
      how: "Claude Mythos Preview, in the same Anthropic release as the HAWK result.",
      changes: "Nothing in practice. The attack is nowhere near practical and full ten-round AES is untouched.",
      reaction: { who: "Matthew Green", text: "A modest improvement on paper.", href: "https://blog.cryptographyengineering.com/2026/07/29/some-notes-about-anthropics-new-results/" },
    },
  },
  "august-2026-ten-advances-two-thirds-of-the-zeros-a-six-sphere": {
    "Complex S⁶": {
      kind: "full", title: "A Complex Structure on the Six-Sphere", film: "six-sphere", era: "solved", status: "claimed",
      hard: "Complex coordinates have to agree everywhere patches of the sphere overlap. The ordinary sphere allows it, almost every higher sphere provably does not, and six dimensions resisted both answers.",
      means: "The claim is that the six-dimensional sphere does admit a complex structure.",
      how: "Levent Alpöge posted a manuscript written by Claude under his direction. A month later Philip Engel posted a self-contained 25-page proof of the key construction.",
      changes: "A question Heinz Hopf raised in 1947 has an answer. With Engel’s account it moves from claimed to expert-checked, pending a journal.",
    },
  },
  "september-4-2026-fermats-last-theorem-in-lean": {
    Fermat: {
      kind: "full", title: "Fermat’s Last Theorem, in Lean", film: "fermat", era: "solved",
      hard: "The proof runs through thousands of pages of 1990s number theory. Formalizing it by hand was a five-year funded project.",
      means: "Nothing new about the mathematics: nobody doubted Fermat. Every step now rests on Lean’s three standard axioms and nothing else.",
      how: "Dozens of Claude agents, coordinated through a platform called Prove2Me, wrote about 13 million lines of Lean in 11 days, using about six billion output tokens.",
      changes: "The cost of certainty. In November 1,000 agents on a public model did it again in 30 hours, seven times shorter, by Anthropic’s own measurement.",
      reaction: { who: "Kevin Buzzard", text: "It checks out, it tells mathematicians nothing new about the mathematics, and a great deal about what can now be formalized.", href: "https://xenaproject.wordpress.com/2026/09/04/flt-anthropic-has-beaten-me-to-it/" },
    },
  },
  "september-8-2026-ten-thousand-agents-and-navierstokes": {
    "Navier–Stokes": {
      kind: "full", title: "Navier–Stokes Blowup, Forced", film: "navier-stokes", era: "solved",
      hard: "The equations describe every flowing fluid. Nobody could show whether a smooth flow stays smooth for ever or can spin itself up to unbounded speed.",
      means: "For every viscosity there is a smooth force under which a fluid starting from rest reaches unbounded velocity in finite time. It is the forced problem, not the unforced one most people mean.",
      how: "OpenAI reports about 10,000 agents and a solution 88 hours after launch: a 166-page proof and about 640,000 lines of Lean, since accepted by several independent kernels.",
      changes: "The first claim on a Millennium Prize problem. Machine-checked, priority disputed, human review pending.",
      reaction: { who: "Clay Mathematics Institute", text: "The problem has apparently been settled, and its process is deliberately unhurried.", href: "https://www.claymath.org/news/navier-stokes-announcement/" },
    },
  },
  "september-29-2026-complex-structures-on-the-six-sphere": {
    "Complex S⁶": {
      kind: "update", title: "A Complex Structure on the Six-Sphere",
      note: "Philip Engel’s self-contained geometric proof gives readers a second account of the August construction to check. The result moves to expert-checked.",
    },
  },
  "october-2026-722-manuscripts-and-the-end-of-eth": {
    "Unique Games": {
      kind: "full", title: "The Unique Games Conjecture", film: "unique-games", era: "solved",
      hard: "The task is only to tell two situations apart: almost every constraint can be satisfied, or hardly any can. The conjecture says even that is out of reach of efficient algorithms.",
      means: "There is a hard limit on how well efficient algorithms can approximate this kind of problem.",
      how: "The proof was one of the 722 manuscripts OpenAI released on October 6, produced by an internal model.",
      changes: "Open for 24 years. Seven weeks later Dana Moshkovitz published an exposition of the construction at its heart, crediting OpenAI with the proof.",
    },
    Riemann: {
      kind: "update", title: "The Riemann Hypothesis",
      note: "A quasi-Riemann hypothesis from the same release: no zeros of zeta with real part above 7/8, formalized in Lean. A bound, not the full statement.",
    },
    "Exponential Time Hypothesis": {
      kind: "full", title: "The Exponential Time Hypothesis", film: "eth", era: "solved",
      hard: "3-SAT asks whether n true-or-false switches can be set to satisfy a list of rules. Brute force tries 2ⁿ settings, and for about 25 years nobody found anything fundamentally faster.",
      means: "The hypothesis is false. It says nothing about polynomial time, so P versus NP is untouched.",
      how: "An OpenAI internal model, formalized in Lean by the lab. Russell Impagliazzo, Ramamohan Paturi and Ryan Williams are leading a review.",
      changes: "It was the standard assumption behind statements of the form “this cannot be solved much faster than brute force”. A large part of fine-grained complexity is conditional on it.",
      reaction: { who: "MIT Hardness Group", text: "Titled its follow-up paper “ETH is Dead, Long Live SH”.", href: "https://arxiv.org/abs/2611.02650" },
    },
  },
  "november-3-2026-an-upper-bound-for-matrix-multiplication": {
    "Matrix multiplication": {
      kind: "full", title: "The Matrix Multiplication Exponent", film: "matrix-mult", era: "partial",
      hard: "The school method needs n³ multiplications. Strassen showed in 1969 that fewer are enough, and the true exponent, somewhere between 2 and 3, has been a central open problem since.",
      means: "Two n×n matrices can be multiplied with exponent at most 9/4.",
      how: "OpenAI claimed the bound in October. Baitian Li, and then a second team, explained it in expositions written by people.",
      changes: "An upper bound shows how fast an algorithm can run. Settling the exact exponent also needs a proof that nothing does better, and that half is still only a claim.",
    },
  },
  "november-10-2026-yangmills-a-construction-not-the-theory": {
    "Yang–Mills": {
      kind: "full", title: "Yang–Mills Existence and Mass Gap", film: "yang-mills", era: "partial",
      hard: "The classical theory is easy to write down. Defining it as a four-dimensional quantum theory means a continuum limit whose short-distance coupling runs as the perturbative gauge theory does, then a mass gap in the infrared. That identification is the problem.",
      means: "Clay asks for continuum Yang–Mills with a strictly positive mass gap. A Wightman theory obtained as a Wilson scaling limit, with a one-loop running but an OPE unmatched to perturbation theory and no unique infinite-volume limit, is not that result.",
      how: "OpenAI handed a construction to a committee chaired by David Gross. The 10 November assessment finds a Wightman QFT as a scaling limit of Wilson lattice gauge theory, a one-loop running of the coupling, and an OPE with error bounds. It does not match the OPE to perturbation theory, does not prove uniqueness of the infinite-volume limit, claims no mass gap, and does not yet fully understand the proof.",
      changes: "A kernel can certify axioms. Gross’s group calls the short-distance evidence substantial. Physicists are waiting for an RG account they can read, an OPE that matches perturbation theory, and a gap. The Millennium problem stays open. More Lean would not move it.",
      reaction: { who: "Yang–Mills working group", text: "A Wightman theory as a Wilson scaling limit. No unique infinite-volume limit, no mass gap, and the committee does not yet fully understand the proof.", href: "https://github.com/yang-mills-group/YM/blob/main/docs/assessment-1.pdf" },
    },
  },
  "november-20-2026-the-riemann-hypothesis": {
    Riemann: {
      kind: "full", title: "The Riemann Hypothesis", film: "riemann", era: "solved",
      hard: "The zeta function has infinitely many zeros. Trillions had been checked by computer and every one sat on the same line, but no argument covered the rest.",
      means: "Every nontrivial zero has real part one half. That controls how evenly the primes are spread.",
      how: "About six weeks of work between Levent Alpöge and an unreleased Claude. He supplied the direction; he credits Claude with the idea that made it work over the integers. 17.4 million lines of Lean, no paper.",
      changes: "Machine-checked, at the highest standard that label has been held to. Not yet expert-checked, because there is nothing for an expert to read.",
      reaction: { who: "Terence Tao", text: "The proof appears to use the full power of the Langlands programme, and digesting it will take time.", href: "https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/" },
    },
  },
  "november-20-2026-unforced-navierstokes-the-same-day": {
    "Navier–Stokes": {
      kind: "update", title: "Navier–Stokes Blowup, Unforced",
      note: "Alpöge and Buckmaster post the version most people have in mind: a 79-page paper and about 600,000 lines of Lean. Formalized by its authors and not yet independently checked.",
    },
  },
  "november-21-2026-riemann-hypothesis-verification": {
    Riemann: {
      kind: "update", title: "The Riemann Hypothesis",
      note: "The Lean FRO and the Mathlib Initiative confirm that the formal statement matches the Riemann hypothesis and that independent proof checkers accept the proof.",
    },
  },
  "november-23-and-24-2026-complexity-theorys-turn": {
    "VP vs VNP": {
      kind: "full", title: "VP versus VNP", film: "vp-vnp", era: "solved",
      hard: "The determinant and the permanent are almost the same formula. One has a fast method. Showing the other has none means ruling out every clever circuit anyone could ever design.",
      means: "The permanent is fundamentally harder to compute than the determinant, over every field. It is the algebraic cousin of P versus NP and does not settle it.",
      how: "Anthropic posted a paper and Lean proof written by Claude on November 23. OpenAI added its own proof the same day, which it says it found on November 6.",
      changes: "Leslie Valiant’s 1979 question has a formal answer. Anthropic’s repository states that no human mathematician has checked the proof.",
    },
    "Matrix multiplication": {
      kind: "update", title: "The Matrix Multiplication Exponent",
      note: "OpenAI now claims the exact value: ω is 9/4 over every field. The lower bound, the surprising half, rests on OpenAI’s formalization alone.",
    },
    "Linear programming": {
      kind: "full", title: "Strongly Polynomial Linear Programming", film: "linear-programming", era: "solved",
      hard: "Known guarantees on the number of steps depend on how long the numbers in the problem are, not only on how many variables and constraints it has.",
      means: "OpenAI claims an algorithm whose step count depends only on the problem’s dimensions, and a counterexample to the polynomial Hirsch conjecture.",
      how: "An OpenAI model. The rational-input algorithm is formalized in Lean; the result for arbitrary real inputs is under review.",
      changes: "A question open for decades, with an answer that so far comes only from the lab that made it.",
    },
  },
  "november-25-2026-the-proof-shrinks-and-gravity-gets-a-preprint": {
    Factoring: {
      kind: "update", title: "Integer Factoring",
      note: "Google’s paper proves an unconditional running time with the same exponent as the number field sieve. The sieve’s running time was a heuristic estimate; this is a proof. It does not make factoring faster.",
    },
  },
  "november-26-2026-a-chart-of-hypothetical-breakthroughs": {
    "Continuum hypothesis": {
      kind: "update", title: "The Continuum Hypothesis",
      note: "Is there a size of infinity strictly between the counting numbers and the real numbers? The standard axioms cannot decide it either way, which is why it sits on the chart as a joke.",
    },
  },
  "november-29-2026-the-unique-games-conjecture": {
    "Unique Games": {
      kind: "update", title: "The Unique Games Conjecture",
      note: "Dana Moshkovitz publishes an exposition of the construction at the heart of OpenAI’s proof: the first expert account, seven weeks after the release.",
    },
  },
  "november-30-2026-what-would-p-np-mean": {
    "P vs NP": {
      kind: "full", title: "P versus NP", film: "p-vs-np", era: "open",
      hard: "Checking a proposed answer is quick. Finding one can mean trying a vast number of combinations, and nobody has shown whether a shortcut always exists.",
      means: "P = NP would mean that whenever a yes answer can be checked in polynomial time, it can also be found in polynomial time.",
      how: "Open. None of this year’s results settles it: neither the end of ETH nor VP ≠ VNP does.",
      changes: "Timetables, chip layouts and similar puzzles could be solved exactly. Only if the method is fast enough: a running time with the hundredth power counts as polynomial and is useless.",
    },
  },
  "november-30-2026-lattice-cryptography-and-quantum-computers": {
    "Structured lattices": {
      kind: "full", title: "Structured Lattices and Quantum Computers", film: "lattices", era: "partial",
      hard: "Some geometric puzzles on a many-dimensional grid are easy to set and hard to solve. The post-quantum standards ML-KEM and ML-DSA rely on versions with extra algebraic structure.",
      means: "On a sufficiently large quantum computer, Anthropic’s algorithm scales better than earlier methods as one dimension of the puzzle gets very large.",
      how: "Four theoretical papers produced with help from unreleased Claude models.",
      changes: "Nothing in practice. At the sizes the standards use, outside reviewers estimate that even 2¹⁰⁰⁰ quantum operations would fall short. Their advice is to continue the post-quantum transition.",
      reaction: { who: "Cryptography Incident Review Group", text: "The other results strengthen the mathematical case for systems built on unstructured lattices.", href: "https://cirg.org/statements/1/" },
    },
  },
}

interface Discovery {
  /** DOM id of the card: the anchor the bingo card and the chart link to. */
  id: string
  event: MathEvent
  result: ProblemResult
  card: Card
}

/** The sanitizer in the markdown renderer prefixes ids the same way, so old links keep working. */
function cardId(section: string, result: ProblemResult): string {
  return `user-content-${problemAnchor(section, result)}`
}

/** Every result that has a card, in timeline order. */
const DISCOVERIES: readonly Discovery[] = MATH_EVENTS.flatMap((event) =>
  (event.results ?? []).flatMap((result) => {
    const card = CARDS[event.id]?.[result.name]
    return card ? [{ id: cardId(event.id, result), event, result, card }] : []
  }),
)

const BY_ID = new Map(DISCOVERIES.map((discovery) => [discovery.id, discovery]))

function findDiscovery(id: string): Discovery | undefined {
  return BY_ID.get(id)
}

export { cardId, DISCOVERIES, findDiscovery, HEADINGS }
export type { Card, Discovery, Era, FilmName, FullCard, UpdateCard }
