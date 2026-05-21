export interface Ticks {
  ticks: number[]
  min: number
  max: number
}

export function niceTicks(min: number, max: number, count = 5): Ticks {
  if (min === max) { min -= 1; max += 1 }
  const range = max - min
  const rough = range / count
  const pow = Math.pow(10, Math.floor(Math.log10(rough)))
  const norm = rough / pow
  let step: number
  if (norm < 1.5) step = 1 * pow
  else if (norm < 3) step = 2 * pow
  else if (norm < 7) step = 5 * pow
  else step = 10 * pow
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = start; v <= end + 1e-9; v += step) ticks.push(+v.toFixed(10))
  return { ticks, min: start, max: end }
}

export function fmt(v: number): string {
  if (v === 0) return '0'
  if (Math.abs(v) >= 1000) return v.toLocaleString()
  if (Math.abs(v) < 1) return (+v.toFixed(2)).toString()
  return (+v.toFixed(2)).toString()
}
