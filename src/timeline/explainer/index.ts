/** Every discovery film, by the name a card asks for it with. */

import type { FilmName } from "../discoveries"
import type { Explainer } from "./kit"
import { aes, fermat, hawk, knuth, navierStokes, sixSphere, unitDistance } from "./scenes-2026a"
import { eth, lattices, linearProgramming, matrixMult, pVsNp, riemann, uniqueGames, vpVnp, yangMills } from "./scenes-2026b"
import { fourColours, factoring, isogeny, kepler, robbins } from "./scenes-before"

const EXPLAINERS: Record<FilmName, Explainer> = {
  aes,
  eth,
  factoring,
  fermat,
  "four-colours": fourColours,
  hawk,
  isogeny,
  kepler,
  knuth,
  lattices,
  "linear-programming": linearProgramming,
  "matrix-mult": matrixMult,
  "navier-stokes": navierStokes,
  "p-vs-np": pVsNp,
  riemann,
  robbins,
  "six-sphere": sixSphere,
  "unique-games": uniqueGames,
  "unit-distance": unitDistance,
  "vp-vnp": vpVnp,
  "yang-mills": yangMills,
}

export { EXPLAINERS }
