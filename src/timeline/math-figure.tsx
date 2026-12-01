"use client"

import type { FigureName } from "./content"
import { FrontierMathFigure } from "./frontier-math-figure"
import { ProofScaleFigure } from "./proof-scale-figure"

function MathFigure({ figure }: { figure: FigureName }) {
  return figure === "frontier-math" ? <FrontierMathFigure /> : <ProofScaleFigure />
}

export { MathFigure }
