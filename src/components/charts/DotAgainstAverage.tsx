/**
 * One value against an average on a shared track: dot = this bill, black tick = average,
 * faint bar = the gap between them. Blue below the average, orange above.
 */
export function DotAgainstAverage({ value, avg, max, height = 32 }: { value: number; avg: number; max: number; height?: number }) {
  const x = Math.min(100, (value / max) * 100)
  const a = Math.min(100, (avg / max) * 100)
  const above = value > avg + 1e-9
  const colour = above ? "#C8551F" : "#2F7CC0"
  const mid = height / 2
  return (
    <div aria-hidden="true" className="relative" style={{ height }}>
      <div className="absolute inset-x-0 h-0.5 bg-bk-rule" style={{ top: mid - 1 }} />
      <div
        className="absolute h-1.5 rounded-[3px] opacity-25"
        style={{ top: mid - 3, left: `${Math.min(x, a)}%`, width: `${Math.abs(x - a)}%`, background: colour }}
      />
      <div className="absolute -ml-[1.5px] h-[18px] w-[3px] rounded-sm bg-bk-ink" style={{ top: mid - 9, left: `${a}%` }} />
      <div
        className="absolute -ml-2 box-border h-4 w-4 rounded-full border-2 border-white"
        style={{ top: mid - 8, left: `${x}%`, background: colour, boxShadow: `0 0 0 1px ${colour}` }}
      />
    </div>
  )
}
