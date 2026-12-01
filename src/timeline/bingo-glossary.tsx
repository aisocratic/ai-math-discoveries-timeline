import { baselineStatus, EXTRA, SOURCE, topicId } from "./bingo"

function BingoGlossary() {
  return (
    <details className="mb-5 rounded-lg bg-muted px-4 py-3" id="bingo-glossary">
      <summary className="cursor-pointer font-medium">More problems on the bingo card</summary>
      <p className="my-3 text-sm">These squares appear on the <a className="underline" href={SOURCE}>original bingo card</a>.</p>
      <dl>{Object.entries(EXTRA).map(([name, [formula, question]]) => (
        <div className="scroll-mt-28 border-t py-2" id={topicId(name)} key={name}>
          <dt className="font-semibold">{name} · {formula}</dt><dd>{question}</dd><dd className="mt-1 text-sm text-muted-foreground">{baselineStatus(name, false)}</dd>
        </div>
      ))}</dl>
    </details>
  )
}

export { BingoGlossary }
