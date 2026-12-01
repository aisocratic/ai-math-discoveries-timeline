import type { MathEvent } from "./events"
import { STATUS, TALLIED } from "./status"

function segmentStyle(backgroundColor: string, flexGrow?: number) {
  return { backgroundColor, flexGrow }
}

function Ledger({ passed }: { passed: readonly MathEvent[] }) {
  const counts = TALLIED.map((status) => ({
    label: STATUS[status].label, hex: STATUS[status].hex,
    count: passed.filter((event) => event.status === status).length,
  }))
  return (
    <div aria-label="Proof status counts">
      <div className="flex h-1.5 overflow-hidden rounded-full bg-zinc-800" aria-hidden>
        {counts.map(({ label, hex, count }) => (
          <span key={label} style={segmentStyle(hex, count)} />
        ))}
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        {counts.map(({ hex, label, count }) => (
          <div key={label} className="flex items-center gap-1.5 text-[11px] text-zinc-300">
            <dt className="flex flex-1 items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full" style={segmentStyle(hex)} />
              {label}
            </dt>
            <dd className="font-code tabular-nums text-white">{count}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export { Ledger }
