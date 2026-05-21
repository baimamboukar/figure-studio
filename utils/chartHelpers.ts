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

export function logTicks(min: number, max: number): Ticks {
  const safeMin = Math.max(min, 1e-10)
  const safeMax = Math.max(max, safeMin * 10)
  const eMin = Math.floor(Math.log10(safeMin))
  const eMax = Math.ceil(Math.log10(safeMax))
  const ticks: number[] = []
  for (let e = eMin; e <= eMax; e++) ticks.push(Math.pow(10, e))
  return { ticks, min: Math.pow(10, eMin), max: Math.pow(10, eMax) }
}

export function fmtLog(v: number): string {
  if (v >= 1000) return v.toLocaleString()
  if (v >= 1) return String(+v.toFixed(0))
  if (v >= 0.01) return String(+v.toFixed(2))
  const e = Math.round(Math.log10(v))
  return `10^${e}`
}
